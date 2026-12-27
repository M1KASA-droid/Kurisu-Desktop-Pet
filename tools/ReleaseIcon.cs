using System;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.IO;
public static class KurisuIcon {
  public static void Main(){Apply(@"dist\Kurisu\Kurisu.exe",@"picture\amadeus-icon.ico");}
  [DllImport("kernel32",CharSet=CharSet.Unicode,SetLastError=true)]
  static extern IntPtr BeginUpdateResource(string file,bool delete);
  [DllImport("kernel32",CharSet=CharSet.Unicode,SetLastError=true)]
  static extern bool UpdateResource(IntPtr handle,IntPtr type,IntPtr id,ushort lang,byte[] data,int len);
  [DllImport("kernel32",CharSet=CharSet.Unicode,SetLastError=true)]
  static extern bool EndUpdateResource(IntPtr handle,bool discard);
  public static void Apply(string exe,string ico) {
    var bytes=File.ReadAllBytes(ico);
    int n=BitConverter.ToUInt16(bytes,4);
    var group=new byte[6+n*14];
    Array.Copy(bytes,group,6);
    var h=BeginUpdateResource(exe,false);
    if(h==IntPtr.Zero)throw new Win32Exception();
    try {
      for(int i=0;i<n;i++){
        int off=6+i*16;
        var image=new byte[BitConverter.ToInt32(bytes,off+8)];
        Array.Copy(bytes,BitConverter.ToInt32(bytes,off+12),image,0,image.Length);
        Array.Copy(bytes,off,group,6+14*i,12);
        group[18+14*i]=(byte)(i+1);
        if(!UpdateResource(h,(IntPtr)3,(IntPtr)(i+1),1033,image,image.Length))throw new Win32Exception();
      }
      if(!UpdateResource(h,(IntPtr)14,(IntPtr)1,1033,group,group.Length))throw new Win32Exception();
    }catch{EndUpdateResource(h,true);throw;}
    if(!EndUpdateResource(h,false))throw new Win32Exception();
  }
}
