package main

import (
	"encoding/json"
	"fmt"
	"image"
	"image/png"
	"os"
	"path/filepath"
	"time"
)

// dumpData writes what the sections would show, without the browser part.
func dumpData(file string) {
	collect(nil, 0) // the first pass fills the caches, as at the start of the program
	<-dataOK
	collect(nil, 0)
	<-dataOK
	time.Sleep(1200 * time.Millisecond)
	data.Load = load.read()
	b, _ := json.MarshalIndent(data, "", " ")
	os.WriteFile(file, b, 0o600)
}

// selftest checks the capture code without the browser part.
func selftest(dir string) {
	lg, _ := os.Create(filepath.Join(dir, "log.txt"))
	defer lg.Close()
	save := func(n string, im *img) {
		if im == nil {
			fmt.Fprintln(lg, n, "nil")
			return
		}
		o := image.NewRGBA(image.Rect(0, 0, im.W, im.H))
		for y := 0; y < im.H; y++ {
			copy(o.Pix[y*o.Stride:], im.Pix[(im.H-1-y)*im.W*4:(im.H-y)*im.W*4])
		}
		f, _ := os.Create(filepath.Join(dir, n+".png"))
		png.Encode(f, o)
		f.Close()
		fmt.Fprintln(lg, n, im.W, im.H)
	}
	t := time.Now()
	ok := capture()
	fmt.Fprintln(lg, "capture", ok, time.Since(t), mon)
	save("shot", shot)
	for _, w := range wins {
		fmt.Fprintln(lg, w.ID, w.Rect)
		save(fmt.Sprint("win", w.ID), <-winImgs[w.ID])
	}
}
