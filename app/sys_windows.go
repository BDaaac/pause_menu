package main

import (
	"encoding/binary"
	"math"
	"os"
	"path/filepath"
	"runtime"
	"sort"
	"strings"
	"sync"
	"syscall"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

var (
	ole      = windows.NewLazySystemDLL("ole32.dll")
	ntd      = windows.NewLazySystemDLL("ntdll.dll")
	pdhDLL   = windows.NewLazySystemDLL("pdh.dll")
	shell    = windows.NewLazySystemDLL("shell32.dll")
	verDLL   = windows.NewLazySystemDLL("version.dll")
	hidDLL   = windows.NewLazySystemDLL("hid.dll")
	powrprof = windows.NewLazySystemDLL("powrprof.dll")
)

/* ---------- COM ---------- */

type comObj struct{ vt *[64]uintptr }

// The arguments often point to local variables: the directive keeps them alive and in place during the call.
//
//go:uintptrescapes
func (o *comObj) call(i int, a ...uintptr) uintptr {
	r, _, _ := syscall.SyscallN(o.vt[i], append([]uintptr{uintptr(unsafe.Pointer(o))}, a...)...)
	return r
}
func (o *comObj) free() { o.call(2) }

func guid(s string) *windows.GUID { g, _ := windows.GUIDFromString(s); return &g }

func create(cls, iid string) *comObj {
	var o *comObj
	r, _, _ := ole.NewProc("CoCreateInstance").Call(uintptr(unsafe.Pointer(guid(cls))), 0, 23, uintptr(unsafe.Pointer(guid(iid))), uintptr(unsafe.Pointer(&o)))
	if r != 0 {
		return nil
	}
	return o
}

func (o *comObj) query(iid string) *comObj {
	var p *comObj
	if o.call(0, uintptr(unsafe.Pointer(guid(iid))), uintptr(unsafe.Pointer(&p))) != 0 {
		return nil
	}
	return p
}

// withCOM runs f on a thread of its own with COM ready, and waits for it.
func withCOM(f func()) {
	done := make(chan struct{})
	go func() {
		defer close(done)
		runtime.LockOSThread()
		defer runtime.UnlockOSThread()
		ole.NewProc("CoInitializeEx").Call(0, 2)
		defer ole.NewProc("CoUninitialize").Call()
		f()
	}()
	<-done
}

// taskStr copies a string allocated by COM and frees it.
func taskStr(p *uint16) string {
	if p == nil {
		return ""
	}
	s := windows.UTF16PtrToString(p)
	ole.NewProc("CoTaskMemFree").Call(uintptr(unsafe.Pointer(p)))
	return s
}

/* ---------- sound ---------- */

type propKey struct {
	ID  windows.GUID
	Pid uint32
}

// endpoint opens the default device: flow 0 is playback, 1 is the microphone.
func endpoint(flow uintptr, f func(dev, vol *comObj)) {
	en := create("{BCDE0395-E52F-467C-8E3D-C4579291692E}", "{A95664D2-9614-4F35-A746-DE8DB63617E6}")
	if en == nil {
		return
	}
	defer en.free()
	var dev, vol *comObj
	if en.call(4, flow, 0, uintptr(unsafe.Pointer(&dev))) != 0 {
		return
	}
	defer dev.free()
	if dev.call(3, uintptr(unsafe.Pointer(guid("{5CDF2C82-841E-4546-9722-0CF74078229A}"))), 23, 0, uintptr(unsafe.Pointer(&vol))) != 0 {
		return
	}
	defer vol.free()
	f(dev, vol)
}

type soundT struct {
	OK   bool   `json:"ok"`
	Vol  int    `json:"vol"`
	Mute bool   `json:"mute"`
	Name string `json:"name"`
}

func readSound(flow uintptr) (s soundT) {
	endpoint(flow, func(dev, vol *comObj) {
		var v float32
		var m int32
		s.OK = vol.call(9, uintptr(unsafe.Pointer(&v))) == 0
		vol.call(15, uintptr(unsafe.Pointer(&m)))
		s.Vol, s.Mute = int(math.Round(float64(v)*100)), m != 0
		var ps *comObj
		if dev.call(4, 0, uintptr(unsafe.Pointer(&ps))) == 0 {
			defer ps.free()
			var pv struct {
				vt  uint16
				_   [6]byte
				str *uint16
				_   uintptr
			}
			k := propKey{*guid("{A45C254E-DF1C-4EFD-8020-67D146A850E0}"), 14}
			if ps.call(5, uintptr(unsafe.Pointer(&k)), uintptr(unsafe.Pointer(&pv))) == 0 && pv.vt == 31 {
				s.Name = taskStr(pv.str)
			}
		}
	})
	return
}

func setVolume(v int) {
	withCOM(func() {
		endpoint(0, func(_, vol *comObj) { vol.call(7, uintptr(math.Float32bits(float32(v)/100)), 0) })
	})
}

func setMute(flow uintptr, on bool) {
	b := uintptr(0)
	if on {
		b = 1
	}
	withCOM(func() { endpoint(flow, func(_, vol *comObj) { vol.call(14, b, 0) }) })
}

/* ---------- brightness of the built-in screen ---------- */

func lcd(code uint32, in, out []byte) bool {
	h, err := windows.CreateFile(windows.StringToUTF16Ptr(`\\.\LCD`), 0, 3, nil, windows.OPEN_EXISTING, 0, 0)
	if err != nil {
		return false
	}
	defer windows.CloseHandle(h)
	var pi, po *byte
	if len(in) > 0 {
		pi = &in[0]
	}
	if len(out) > 0 {
		po = &out[0]
	}
	var n uint32
	return windows.DeviceIoControl(h, code, pi, uint32(len(in)), po, uint32(len(out)), &n, nil) == nil
}

func brightness() int {
	b := make([]byte, 3)
	if !lcd(0x230498, nil, b) {
		return -1
	}
	if ac, _, _ := power(); ac {
		return int(b[1])
	}
	return int(b[2])
}

// Windows keeps one brightness for mains and another for the battery: only the one in use changes.
func setBrightness(v int) bool {
	src := byte(2)
	if ac, _, _ := power(); ac {
		src = 1
	}
	return lcd(0x23049C, []byte{src, byte(v), byte(v)}, nil)
}

/* ---------- network ---------- */

func network() (name string) {
	m := create("{DCB00C01-570F-4A9B-8D69-199FDBA5723B}", "{DCB00000-570F-4A9B-8D69-199FDBA5723B}")
	if m == nil {
		return
	}
	defer m.free()
	var en *comObj
	if m.call(7, 1, uintptr(unsafe.Pointer(&en))) != 0 || en == nil {
		return
	}
	defer en.free()
	for {
		var n *comObj
		var got uint32
		if en.call(8, 1, uintptr(unsafe.Pointer(&n)), uintptr(unsafe.Pointer(&got))) != 0 || got == 0 {
			return
		}
		var b *uint16
		var inet int16
		n.call(7, uintptr(unsafe.Pointer(&b)))
		n.call(15, uintptr(unsafe.Pointer(&inet)))
		n.free()
		if b == nil {
			continue
		}
		s := windows.UTF16PtrToString(b)
		windows.NewLazySystemDLL("oleaut32.dll").NewProc("SysFreeString").Call(uintptr(unsafe.Pointer(b)))
		if name == "" || inet != 0 {
			name = s
		}
		if inet != 0 {
			return
		}
	}
}

/* ---------- power, memory, disk ---------- */

// power returns: on mains, percent (-1 without a battery), seconds left (-1 unknown)
func power() (ac bool, pct, left int) {
	var b [12]byte
	k32.NewProc("GetSystemPowerStatus").Call(uintptr(unsafe.Pointer(&b[0])))
	pct, left = int(b[2]), int(int32(binary.LittleEndian.Uint32(b[4:])))
	if b[1]&128 != 0 || b[2] == 255 {
		pct = -1
	}
	return b[0] == 1, pct, left
}

func memory() (used, total uint64) {
	var m struct {
		Len, Load     uint32
		Total, Avail  uint64
		_, _, _, _, _ uint64
	}
	m.Len = uint32(unsafe.Sizeof(m))
	k32.NewProc("GlobalMemoryStatusEx").Call(uintptr(unsafe.Pointer(&m)))
	return m.Total - m.Avail, m.Total
}

func disk() (free, total uint64) {
	d := os.Getenv("SystemDrive")
	if d == "" {
		d = "C:"
	}
	windows.GetDiskFreeSpaceEx(windows.StringToUTF16Ptr(d+`\`), nil, &total, &free)
	return
}

/* ---------- processes and load ---------- */

type proc struct {
	pid, ppid        uint32
	name             string
	cpu, ws, created int64
}

func processes() map[uint32]proc {
	size := uint32(1 << 20)
	for range 6 {
		buf := make([]byte, size)
		var need uint32
		r, _, _ := ntd.NewProc("NtQuerySystemInformation").Call(5, uintptr(unsafe.Pointer(&buf[0])), uintptr(size), uintptr(unsafe.Pointer(&need)))
		if uint32(r) == 0xC0000004 {
			size = need + 1<<17
			continue
		}
		if r != 0 {
			return nil
		}
		out := map[uint32]proc{}
		base := uintptr(unsafe.Pointer(&buf[0]))
		for o := 0; ; {
			e := buf[o:]
			q := func(i int) int64 { return int64(binary.LittleEndian.Uint64(e[i:])) }
			p := proc{pid: uint32(q(80)), ppid: uint32(q(88)), ws: q(8), created: q(32), cpu: q(40) + q(48)}
			if n, at := int(binary.LittleEndian.Uint16(e[56:])), uintptr(q(64)); n > 0 && at >= base && at+uintptr(n) <= base+uintptr(len(buf)) {
				s := buf[at-base:]
				u := make([]uint16, n/2)
				for i := range u {
					u[i] = binary.LittleEndian.Uint16(s[i*2:])
				}
				p.name = windows.UTF16ToString(u)
			}
			out[p.pid] = p
			next := int(binary.LittleEndian.Uint32(e))
			if next == 0 {
				runtime.KeepAlive(buf)
				return out
			}
			o += next
		}
	}
	return nil
}

// ownTree is this program with the browser processes that draw the menu.
func ownTree(ps map[uint32]proc) map[uint32]bool {
	own := map[uint32]bool{uint32(os.Getpid()): true}
	for more := true; more; {
		more = false
		for _, p := range ps {
			if own[p.ppid] && !own[p.pid] && p.created >= ps[p.ppid].created {
				own[p.pid], more = true, true
			}
		}
	}
	return own
}

type pathKey struct {
	pid     uint32
	created int64
}

var (
	pathMu    sync.Mutex
	pathCache = map[pathKey]string{}
	descCache = map[string]string{}
)

func exeOf(p proc) string {
	pathMu.Lock()
	defer pathMu.Unlock()
	k := pathKey{p.pid, p.created}
	if s, ok := pathCache[k]; ok {
		return s
	}
	if len(pathCache) > 4000 {
		pathCache = map[pathKey]string{}
	}
	s := ""
	if h, err := windows.OpenProcess(0x1000, false, p.pid); err == nil {
		b := make([]uint16, 1024)
		n := uint32(len(b))
		if r, _, _ := k32.NewProc("QueryFullProcessImageNameW").Call(uintptr(h), 0, uintptr(unsafe.Pointer(&b[0])), uintptr(unsafe.Pointer(&n))); r != 0 {
			s = windows.UTF16ToString(b[:n])
		}
		windows.CloseHandle(h)
	}
	pathCache[k] = s
	return s
}

// Russian, English
var niceNames = map[string][2]string{"explorer.exe": {"Проводник", "File Explorer"}, "windowsterminal.exe": {"Терминал", "Terminal"}, "steam.exe": {"Steam", "Steam"},
	"steamwebhelper.exe": {"Steam", "Steam"}, "claude.exe": {"Claude", "Claude"}, "msmpeng.exe": {"Защитник Windows", "Windows Defender"}, "dwm.exe": {"Рабочий стол", "Desktop"},
	"system": {"Windows", "Windows"}, "svchost.exe": {"Службы Windows", "Windows services"}, "msedgewebview2.exe": {"Edge WebView", "Edge WebView"}, "node.exe": {"Node.js", "Node.js"},
	"applicationframehost.exe": {"Приложение Windows", "Windows app"}, "memory compression": {"Сжатая память", "Compressed memory"}, "registry": {"Windows", "Windows"},
	"searchindexer.exe": {"Поиск Windows", "Windows Search"}, "tiworker.exe": {"Обновление Windows", "Windows Update"}}

// appName is what a person would call the program behind an exe.
func appName(exe, name string) string {
	if name == "" {
		name = filepath.Base(exe)
	}
	if n, ok := niceNames[strings.ToLower(name)]; ok {
		return tr(n[0], n[1])
	}
	pathMu.Lock()
	defer pathMu.Unlock()
	if d, ok := descCache[exe]; ok && exe != "" {
		return d
	}
	d := ""
	if exe != "" {
		d = fileDescription(exe)
	}
	if d == "" || len([]rune(d)) > 28 {
		d = strings.TrimSuffix(name, filepath.Ext(name))
	}
	descCache[exe] = d
	return d
}

func fileDescription(exe string) string {
	n, _, _ := verDLL.NewProc("GetFileVersionInfoSizeW").Call(s16(exe), 0)
	if n == 0 {
		return ""
	}
	b := make([]byte, n)
	at := uintptr(unsafe.Pointer(&b[0]))
	if r, _, _ := verDLL.NewProc("GetFileVersionInfoW").Call(s16(exe), 0, n, at); r == 0 {
		return ""
	}
	var tr *[2]uint16
	var l uint32
	q := verDLL.NewProc("VerQueryValueW")
	if r, _, _ := q.Call(at, s16(`\VarFileInfo\Translation`), uintptr(unsafe.Pointer(&tr)), uintptr(unsafe.Pointer(&l))); r == 0 || l < 4 {
		return ""
	}
	const hx = "0123456789abcdef"
	id := make([]byte, 0, 8)
	for _, v := range tr {
		id = append(id, hx[v>>12], hx[v>>8&15], hx[v>>4&15], hx[v&15])
	}
	var s *uint16
	if r, _, _ := q.Call(at, s16(`\StringFileInfo\`+string(id)+`\FileDescription`), uintptr(unsafe.Pointer(&s)), uintptr(unsafe.Pointer(&l))); r == 0 || l == 0 {
		return ""
	}
	d := strings.TrimSpace(windows.UTF16PtrToString(s))
	runtime.KeepAlive(b)
	return d
}

type loadT struct {
	CPU     int     `json:"cpu"` // percent used by everything except this menu
	CPUTop  string  `json:"cpuTop"`
	CPUTopV int     `json:"cpuTopV"`
	GPU     int     `json:"gpu"`
	Mem     float64 `json:"mem"` // GB
	MemAll  float64 `json:"memAll"`
	MemTop  string  `json:"memTop"`
	MemTopV float64 `json:"memTopV"`
	Free    float64 `json:"free"`
	Disk    float64 `json:"disk"`
	Busy    int     `json:"busy"` // percent of the time the disks work, -1: no data
	AC      bool    `json:"ac"`
	Bat     int     `json:"bat"`
	Left    int     `json:"left"`
	Up      int64   `json:"up"` // seconds since the start of Windows
	Threads int     `json:"threads"`
	Ready   bool    `json:"ready"`
}

type meter struct {
	sync.Mutex
	at               time.Time
	busy, all        uint64
	ps               map[uint32]proc
	query, counter   uintptr
	idle             uintptr
	gpuTried, gpuTwo bool
	last             loadT
}

var load meter

func cpuTimes() (busy, all uint64) {
	var i, k, u uint64
	k32.NewProc("GetSystemTimes").Call(uintptr(unsafe.Pointer(&i)), uintptr(unsafe.Pointer(&k)), uintptr(unsafe.Pointer(&u)))
	return k + u - i, k + u
}

// restart makes the next read measure from this moment.
func (m *meter) restart() {
	m.Lock()
	defer m.Unlock()
	m.at, m.ps = time.Now(), processes()
	m.busy, m.all = cpuTimes()
	m.gpuTwo = false
	m.gpu(nil)
	m.last.Ready = false
}

const gb = 1 << 30

func (m *meter) read() loadT {
	m.Lock()
	defer m.Unlock()
	if !m.at.IsZero() && time.Since(m.at) < 600*time.Millisecond {
		return m.last
	}
	ps := processes()
	busy, all := cpuTimes()
	own := ownTree(ps)
	l := loadT{GPU: -1, Threads: runtime.NumCPU()}
	if m.ps != nil && all > m.all {
		total, mine := float64(all-m.all), int64(0)
		by := map[string]int64{}
		for id, p := range ps {
			o, ok := m.ps[id]
			d := p.cpu
			if ok && o.created == p.created {
				d -= o.cpu
			}
			if id == 0 || d <= 0 {
				continue
			}
			if own[id] {
				mine += d
			} else {
				by[appName(exeOf(p), p.name)] += d
			}
		}
		l.CPU = int(math.Round(100 * max(0, float64(busy-m.busy)-float64(mine)) / total))
		n, v := top(by)
		l.CPUTop, l.CPUTopV, l.Ready = n, int(math.Round(100*float64(v)/total)), true
	}
	mem := map[string]int64{}
	for id, p := range ps {
		if id > 4 && !own[id] && p.name != "Memory Compression" && p.name != "Registry" {
			mem[appName(exeOf(p), p.name)] += p.ws
		}
	}
	n, v := top(mem)
	used, tot := memory()
	fr, dt := disk()
	l.MemTop, l.MemTopV, l.Mem, l.MemAll, l.Free, l.Disk = n, float64(v)/gb, float64(used)/gb, float64(tot)/gb, float64(fr)/gb, float64(dt)/gb
	l.GPU = m.gpu(own)
	l.Busy = m.disks()
	l.AC, l.Bat, l.Left = power()
	up, _, _ := k32.NewProc("GetTickCount64").Call()
	l.Up = int64(up) / 1000
	m.at, m.ps, m.busy, m.all, m.last = time.Now(), ps, busy, all, l
	return l
}

func top(m map[string]int64) (name string, v int64) {
	for k, x := range m {
		if x > v || x == v && k < name {
			name, v = k, x
		}
	}
	return
}

// gpu adds up every engine over the programs and returns the busiest one, as Task Manager does. -1: no data.
func (m *meter) gpu(own map[uint32]bool) int {
	if !m.gpuTried {
		m.gpuTried = true
		if r, _, _ := pdhDLL.NewProc("PdhOpenQueryW").Call(0, 0, uintptr(unsafe.Pointer(&m.query))); r != 0 {
			return -1
		}
		if r, _, _ := pdhDLL.NewProc("PdhAddEnglishCounterW").Call(m.query, s16(`\GPU Engine(*)\Utilization Percentage`), 0, uintptr(unsafe.Pointer(&m.counter))); r != 0 {
			m.counter = 0
		}
		if r, _, _ := pdhDLL.NewProc("PdhAddEnglishCounterW").Call(m.query, s16(`\PhysicalDisk(_Total)\% Idle Time`), 0, uintptr(unsafe.Pointer(&m.idle))); r != 0 {
			m.idle = 0
		}
	}
	if r, _, _ := pdhDLL.NewProc("PdhCollectQueryData").Call(m.query); r != 0 {
		return -1
	}
	if !m.gpuTwo { // a rate needs two readings
		m.gpuTwo = true
		return -1
	}
	if m.counter == 0 {
		return -1
	}
	type item struct {
		name   *uint16
		status uint32
		_      uint32
		v      float64
	}
	f := pdhDLL.NewProc("PdhGetFormattedCounterArrayW")
	var size, n uint32
	f.Call(m.counter, 0x200, uintptr(unsafe.Pointer(&size)), uintptr(unsafe.Pointer(&n)), 0)
	if size == 0 {
		return -1
	}
	buf := make([]uint64, size/8+1)
	if r, _, _ := f.Call(m.counter, 0x200, uintptr(unsafe.Pointer(&size)), uintptr(unsafe.Pointer(&n)), uintptr(unsafe.Pointer(&buf[0]))); r != 0 {
		return -1
	}
	eng := map[string]float64{}
	for _, it := range unsafe.Slice((*item)(unsafe.Pointer(&buf[0])), n) {
		// pid_1234_luid_0x0_0x1_phys_0_eng_0_engtype_3D
		s := windows.UTF16PtrToString(it.name)
		a := strings.SplitN(s, "_", 3)
		if it.status > 1 || len(a) < 3 {
			continue
		}
		pid := uint32(0)
		for _, c := range a[1] {
			pid = pid*10 + uint32(c-'0')
		}
		if !own[pid] {
			eng[a[2]] += it.v
		}
	}
	runtime.KeepAlive(buf)
	b := 0.0
	for _, v := range eng {
		b = max(b, v)
	}
	return int(math.Round(min(100, b)))
}

// disks: how busy they are. Uses the reading taken by gpu.
func (m *meter) disks() int {
	var v struct {
		status uint32
		_      uint32
		v      float64
	}
	if m.idle == 0 {
		return -1
	}
	if r, _, _ := pdhDLL.NewProc("PdhGetFormattedCounterValue").Call(m.idle, 0x200, 0, uintptr(unsafe.Pointer(&v))); r != 0 || v.status > 1 {
		return -1
	}
	return int(math.Round(min(100, max(0, 100-v.v))))
}

/* ---------- devices ---------- */

type devT struct {
	Kind  string `json:"kind"` // sound, mouse, keyboard, screen, pad
	Name  string `json:"name"`
	Bus   string `json:"bus"` // usb, bt, in; empty: not connected
	Bat   int    `json:"bat"`
	Size  string `json:"size"` // screens only
	Hz    int    `json:"hz"`
	Count int    `json:"count"`
}

type rawDev struct {
	typ       uint32
	page, use uint16
	path      string
}

func rawDevices() (out []rawDev) {
	type item struct {
		h   uintptr
		typ uint32
	}
	list, info := u32.NewProc("GetRawInputDeviceList"), u32.NewProc("GetRawInputDeviceInfoW")
	var n uint32
	list.Call(0, uintptr(unsafe.Pointer(&n)), unsafe.Sizeof(item{}))
	if n == 0 {
		return
	}
	n += 8
	a := make([]item, n)
	r, _, _ := list.Call(uintptr(unsafe.Pointer(&a[0])), uintptr(unsafe.Pointer(&n)), unsafe.Sizeof(item{}))
	if int32(r) < 0 {
		return
	}
	for _, d := range a[:r] {
		var b [512]uint16
		size := uint32(len(b))
		info.Call(d.h, 0x20000007, uintptr(unsafe.Pointer(&b[0])), uintptr(unsafe.Pointer(&size)))
		x := rawDev{typ: d.typ, path: strings.ToUpper(windows.UTF16ToString(b[:]))}
		var ri [32]byte
		ri[0], size = 32, 32
		info.Call(d.h, 0x2000000b, uintptr(unsafe.Pointer(&ri[0])), uintptr(unsafe.Pointer(&size)))
		if d.typ == 2 {
			x.page, x.use = binary.LittleEndian.Uint16(ri[20:]), binary.LittleEndian.Uint16(ri[22:])
		}
		if x.path != "" && !strings.Contains(x.path, "ROOT#") {
			out = append(out, x)
		}
	}
	return
}

func (d rawDev) bus() string {
	switch {
	case strings.Contains(d.path, "{00001124-") || strings.Contains(d.path, "{00001812-") || strings.Contains(d.path, "BTH"):
		return "bt"
	case strings.Contains(d.path, "#VID_"):
		return "usb"
	}
	return "in"
}

// model is the vendor and product part of the path: one mouse may also report a keyboard
func (d rawDev) model() string {
	i := strings.Index(d.path, "VID")
	if i < 0 {
		return d.path
	}
	s := d.path[i:]
	if j := strings.Index(s, "PID"); j >= 0 && len(s) >= j+8 {
		return s[:j+8]
	}
	return s
}

func (d rawDev) product() string {
	h, err := windows.CreateFile(windows.StringToUTF16Ptr(d.path), 0, 3, nil, windows.OPEN_EXISTING, 0, 0)
	if err != nil {
		return ""
	}
	defer windows.CloseHandle(h)
	var b [127]uint16
	if r, _, _ := hidDLL.NewProc("HidD_GetProductString").Call(uintptr(h), uintptr(unsafe.Pointer(&b[0])), 254); r&0xff == 0 {
		return ""
	}
	return strings.TrimSpace(windows.UTF16ToString(b[:]))
}

// bluetoothBatteries lists connected Bluetooth devices that report a charge.
func bluetoothBatteries() map[string]int {
	out := map[string]int{}
	cm := windows.NewLazySystemDLL("cfgmgr32.dll")
	prop := cm.NewProc("CM_Get_DevNode_PropertyW")
	name := propKey{*guid("{A45C254E-DF1C-4EFD-8020-67D146A850E0}"), 14}
	bat := propKey{*guid("{104EA319-6EE2-4701-BD47-8DDBF425BBE5}"), 2}
	conn := propKey{*guid("{83DA6326-97A6-4088-9453-A1923F573B29}"), 15}
	for _, en := range []string{"BTHENUM", "BTHLE", "BTHLEDEVICE"} {
		var n uint32
		if r, _, _ := cm.NewProc("CM_Get_Device_ID_List_SizeW").Call(uintptr(unsafe.Pointer(&n)), s16(en), 0x101); r != 0 || n < 2 {
			continue
		}
		b := make([]uint16, n)
		if r, _, _ := cm.NewProc("CM_Get_Device_ID_ListW").Call(s16(en), uintptr(unsafe.Pointer(&b[0])), uintptr(n), 0x101); r != 0 {
			continue
		}
		for i := 0; i < len(b) && b[i] != 0; {
			j := i
			for j < len(b) && b[j] != 0 {
				j++
			}
			var node uint32
			r, _, _ := cm.NewProc("CM_Locate_DevNodeW").Call(uintptr(unsafe.Pointer(&node)), uintptr(unsafe.Pointer(&b[i])), 0)
			i = j + 1
			if r != 0 {
				continue
			}
			get := func(k *propKey) []byte {
				var typ uint32
				v := make([]byte, 512)
				sz := uint32(len(v))
				if r, _, _ := prop.Call(uintptr(node), uintptr(unsafe.Pointer(k)), uintptr(unsafe.Pointer(&typ)), uintptr(unsafe.Pointer(&v[0])), uintptr(unsafe.Pointer(&sz)), 0); r != 0 {
					return nil
				}
				return v[:sz]
			}
			c := get(&bat)
			if len(c) != 1 || c[0] > 100 {
				continue
			}
			if on := get(&conn); len(on) == 1 && on[0] == 0 {
				continue
			}
			if nm := get(&name); len(nm) > 2 {
				u := make([]uint16, len(nm)/2)
				for x := range u {
					u[x] = binary.LittleEndian.Uint16(nm[x*2:])
				}
				out[windows.UTF16ToString(u)] = int(c[0])
			}
		}
	}
	return out
}

func devices(s soundT) []devT {
	raw, bt := rawDevices(), bluetoothBatteries()
	rank := map[string]int{"bt": 0, "usb": 1, "in": 2}
	charge := func(n string) int {
		for k, v := range bt {
			if n != "" && (strings.Contains(strings.ToLower(n), strings.ToLower(k)) || strings.Contains(strings.ToLower(k), strings.ToLower(n))) {
				return v
			}
		}
		return -1
	}
	pick := func(kind string, ok func(rawDev) bool) (devT, string) {
		var c []rawDev
		for _, d := range raw {
			if ok(d) {
				c = append(c, d)
			}
		}
		if len(c) == 0 {
			return devT{Kind: kind, Bat: -1}, ""
		}
		sort.SliceStable(c, func(i, j int) bool { return rank[c[i].bus()] < rank[c[j].bus()] })
		n := ""
		if c[0].bus() != "in" {
			n = c[0].product()
		}
		return devT{Kind: kind, Name: n, Bus: c[0].bus(), Bat: charge(n)}, c[0].model()
	}
	snd := devT{Kind: "sound", Name: s.Name, Bat: charge(s.Name)}
	if s.OK {
		snd.Bus = "in"
	}
	mouse, model := pick("mouse", func(d rawDev) bool { return d.typ == 0 })
	kb, _ := pick("keyboard", func(d rawDev) bool { return d.typ == 1 && (d.bus() == "in" || d.model() != model) })
	pad, _ := pick("pad", func(d rawDev) bool { return d.typ == 2 && d.page == 1 && (d.use == 4 || d.use == 5) })
	return []devT{snd, mouse, kb, screenDev(), pad}
}

func screenDev() devT {
	var dm [220]byte // DEVMODEW
	binary.LittleEndian.PutUint16(dm[68:], 220)
	u32.NewProc("EnumDisplaySettingsW").Call(0, ^uintptr(0), uintptr(unsafe.Pointer(&dm[0])))
	g := func(i int) int { return int(binary.LittleEndian.Uint32(dm[i:])) }
	n, _, _ := u32.NewProc("GetSystemMetrics").Call(80)
	d := devT{Kind: "screen", Bus: "usb", Bat: -1, Size: itoa(g(172)) + "×" + itoa(g(176)), Hz: g(184), Count: int(n)}
	if n == 1 && lcd(0x230498, nil, make([]byte, 3)) {
		d.Bus = "in"
	}
	return d
}
