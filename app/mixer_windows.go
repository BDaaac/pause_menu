package main

import (
	"math"
	"path/filepath"
	"sort"
	"strings"
	"unsafe"
)

// The volume of every program that plays through the current speakers.

type mixT struct {
	Name string `json:"name"`
	Vol  int    `json:"vol"`  // 0 when muted
	Live bool   `json:"live"` // makes sound right now
}

// mixer calls f for every stream of sound with the name of its program. Needs withCOM.
func mixer(ps map[uint32]proc, f func(name string, state int32, vol *comObj)) {
	own := ownTree(ps)
	endpoint(0, func(dev, _ *comObj) {
		var m, en *comObj
		if dev.call(3, uintptr(unsafe.Pointer(guid("{77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F}"))), 23, 0, uintptr(unsafe.Pointer(&m))) != 0 {
			return
		}
		defer m.free()
		if m.call(5, uintptr(unsafe.Pointer(&en))) != 0 {
			return
		}
		defer en.free()
		var n int32
		en.call(3, uintptr(unsafe.Pointer(&n)))
		for i := range n {
			var s *comObj
			if en.call(4, uintptr(i), uintptr(unsafe.Pointer(&s))) != 0 || s == nil {
				continue
			}
			func() {
				defer s.free()
				var state int32
				var pid uint32
				s.call(3, uintptr(unsafe.Pointer(&state)))
				c := s.query("{BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D}")
				if c == nil {
					return
				}
				defer c.free()
				c.call(14, uintptr(unsafe.Pointer(&pid)))
				p, ok := ps[pid]
				// 2: the stream has ended; 0 from method 15: the sounds of Windows itself
				if !ok || pid == 0 || state == 2 || own[pid] || c.call(15) == 0 {
					return
				}
				// a page inside another program sounds under the name of that program
				for k := 0; k < 4 && strings.EqualFold(p.name, "msedgewebview2.exe"); k++ {
					up, ok := ps[p.ppid]
					if !ok || up.created > p.created {
						break
					}
					p = up
				}
				vol := s.query("{87CE5498-68D6-44E5-9215-6DA47EF883D8}")
				if vol == nil {
					return
				}
				defer vol.free()
				exe := exeOf(p)
				name := p.name
				if exe != "" {
					name = filepath.Base(exe)
				}
				f(appName(exe, name), state, vol)
			}()
		}
	})
}

func readMix(ps map[uint32]proc) []mixT {
	at := map[string]int{}
	out := []mixT{}
	mixer(ps, func(name string, state int32, vol *comObj) {
		var v float32
		var mute int32
		if vol.call(4, uintptr(unsafe.Pointer(&v))) != 0 {
			return
		}
		vol.call(6, uintptr(unsafe.Pointer(&mute)))
		n := int(math.Round(float64(v) * 100))
		if mute != 0 {
			n = 0
		}
		i, ok := at[name]
		if !ok {
			i = len(out)
			at[name] = i
			out = append(out, mixT{Name: name, Vol: n})
		}
		out[i].Vol = max(out[i].Vol, n)
		out[i].Live = out[i].Live || state == 1
	})
	sort.SliceStable(out, func(i, j int) bool {
		if out[i].Live != out[j].Live {
			return out[i].Live
		}
		return strings.ToLower(out[i].Name) < strings.ToLower(out[j].Name)
	})
	return out
}

// setAppVolume sets every stream of the program; false: it makes no sound any more.
func setAppVolume(name string, v int) (ok bool) {
	ps := processes()
	withCOM(func() {
		mixer(ps, func(n string, _ int32, vol *comObj) {
			if n != name {
				return
			}
			ok = vol.call(3, uintptr(math.Float32bits(float32(v)/100)), 0) == 0 || ok
			if v > 0 {
				vol.call(5, 0, 0)
			}
		})
	})
	return
}
