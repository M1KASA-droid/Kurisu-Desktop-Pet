// Build from the project root with the Windows .NET Framework compiler:
// csc.exe /nologo /optimize+ /out:src\FullscreenWatch.exe tools\FullscreenWatch.cs
using System;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

static class FullscreenWatch {
    [StructLayout(LayoutKind.Sequential)] struct Rect { public int left,top,right,bottom; }
    [StructLayout(LayoutKind.Sequential)] struct Point { public int x,y; }
    [StructLayout(LayoutKind.Sequential)] struct MonitorInfo {
        public int size;
        public Rect bounds, work;
        public uint flags;
    }
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern IntPtr GetShellWindow();
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr hwnd,out Rect rect);
    [DllImport("user32.dll")] static extern bool ClientToScreen(IntPtr hwnd,ref Point point);
    [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr hwnd,uint flags);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern bool GetMonitorInfo(IntPtr monitor,ref MonitorInfo info);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern int GetClassName(IntPtr hwnd,StringBuilder name,int size);
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr context);
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr hwnd,int index);

    static bool Fullscreen(IntPtr hwnd) {
        if (hwnd==GetShellWindow() || IsIconic(hwnd) || !IsWindowVisible(hwnd)) return false;
        // Compare client pixels, not the outer frame (maximized windows have
        // invisible resize borders). Ignore ordinary windows with captions
        // when an auto-hidden taskbar leaves the entire display available.
        if (IsZoomed(hwnd) && (GetWindowLong(hwnd,-16) & 0x00C00000)==0x00C00000) return false;
        Rect client;
        Point origin=new Point();
        MonitorInfo info=new MonitorInfo {size=Marshal.SizeOf(typeof(MonitorInfo))};
        if (!GetClientRect(hwnd,out client) || !ClientToScreen(hwnd,ref origin) ||
            !GetMonitorInfo(MonitorFromWindow(hwnd,0),ref info)) return false;
        Rect m=info.bounds;
        if (origin.x>m.left+1 || origin.y>m.top+1 ||
            origin.x+client.right<m.right-1 || origin.y+client.bottom<m.bottom-1) return false;
        var name=new StringBuilder(128);
        GetClassName(hwnd,name,name.Capacity);
        switch(name.ToString()) {
            case "Progman": case "WorkerW": case "Shell_TrayWnd":
            case "Shell_SecondaryTrayWnd": case "MultitaskingViewFrame":
                return false;
            default: return true;
        }
    }
    static void Main() {
        try { SetProcessDpiAwarenessContext(new IntPtr(-4)); }
        catch (EntryPointNotFoundException) { SetProcessDPIAware(); }
        // EOF on the pipe also ends the watcher if the parent crashes.
        var exit=new ManualResetEvent(false);
        new Thread(()=>{Console.ReadLine();exit.Set();}) {IsBackground=true}.Start();
        bool? last=null;
        int misses=0;
        do {
            var hwnd=GetForegroundWindow();
            bool full=hwnd!=IntPtr.Zero && Fullscreen(hwnd);
            if (full==last) {misses=0;continue;}
            // Debounce focus gaps during resolution changes and Alt+Tab.
            if (!full && last==true && ++misses<2) continue;
            misses=0;last=full;
            try { Console.WriteLine(full?"1":"0"); }
            catch (System.IO.IOException) { return; }
        } while(!exit.WaitOne(300));
    }
}
