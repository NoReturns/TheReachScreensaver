// Cosmic web for the CMB finale: an original particle-mesh gravity simulation, run offline.
// Gaussian initial conditions with a LambdaCDM spectrum (Planck-like parameters, Eisenstein-Hu no-wiggle transfer
// function) are moved by the Zel'dovich approximation to a = 0.05 and evolved to today with a kick-drift-kick
// leapfrog on a periodic mesh. Nothing is taken from any published simulation. The result is a statistical model of
// the cosmic web, not a map of any real region.
//   dotnet run -c Release -- <N, a power of two> <box Mpc> <steps> <out folder>
// Output: web.bin (layout in Export) and web.json. The same arguments give the same structure.
using System;using System.Diagnostics;using System.IO;using System.Linq;using System.Numerics;using System.Threading.Tasks;

static class P{
 const double Om=.315,Ol=1-Om,h=.674,Ob=.0493,ns=.965,sigma8=.811,TAU=2*Math.PI;
 const int Seed=20261218,B=16; // B lines per FFT batch
 static int N;static double L;static float[] re,im;
 static readonly ParallelOptions cores=new(){MaxDegreeOfParallelism=Math.Max(2,Environment.ProcessorCount-4)}; // leave the desktop responsive
 static void For(int n,Action<int> f)=>Parallel.For(0,n,cores,f);
 static double E(double a)=>Math.Sqrt(Om/(a*a*a)+Ol);
 static double Growth(double a){const int n=4000;double s=0;for(int i=0;i<n;i++){double x=(i+.5)/n*a;s+=1/Math.Pow(x*E(x),3)*a/n;}return E(a)*s;}

 /* ---- FFT: radix-2, batches of B lines, vectorised across the batch ---- */
 static float[] cw,sw;static int[] rev;
 static void Plan(){cw=new float[N/2];sw=new float[N/2];for(int i=0;i<N/2;i++){cw[i]=(float)Math.Cos(TAU*i/N);sw[i]=(float)-Math.Sin(TAU*i/N);}
  int b=BitOperations.Log2((uint)N);rev=new int[N];for(int i=0;i<N;i++){int r=0;for(int k=0;k<b;k++)if((i>>k&1)!=0)r|=1<<(b-1-k);rev[i]=r;}}
 static unsafe void Lines(float* r,float* m,bool inverse){
  int V=Vector<float>.Count;
  for(int half=1;half<N;half*=2){int step=N/(2*half);
   for(int k=0;k<half;k++){
    var wr=new Vector<float>(cw[k*step]);var wi=new Vector<float>(inverse?-sw[k*step]:sw[k*step]);
    for(int i=k;i<N;i+=2*half){float* ar=r+i*B,ai=m+i*B,br=r+(i+half)*B,bi=m+(i+half)*B;
     for(int v=0;v<B;v+=V){var xr=*(Vector<float>*)(br+v);var xi=*(Vector<float>*)(bi+v);var yr=*(Vector<float>*)(ar+v);var yi=*(Vector<float>*)(ai+v);
      var tr=xr*wr-xi*wi;var ti=xr*wi+xi*wr;
      *(Vector<float>*)(br+v)=yr-tr;*(Vector<float>*)(bi+v)=yi-ti;*(Vector<float>*)(ar+v)=yr+tr;*(Vector<float>*)(ai+v)=yi+ti;}}}}
 }
 static unsafe void Fft(bool inverse){
  long n=N;
  for(int axis=0;axis<3;axis++){long stride=axis==0?1:axis==1?n:n*n,across=axis==0?n:1,outer=axis==2?n:n*n;
   For(N,o=>{
    float* r=stackalloc float[N*B],m=stackalloc float[N*B];
    fixed(float* R=re,I=im)for(int l=0;l<N;l+=B){
     long start=o*outer+l*across;
     for(int i=0;i<N;i++){long s=start+i*stride;int d=rev[i]*B;for(int b=0;b<B;b++){r[d+b]=R[s+b*across];m[d+b]=I[s+b*across];}}
     Lines(r,m,inverse);
     for(int i=0;i<N;i++){long s=start+i*stride;int d=i*B;for(int b=0;b<B;b++){R[s+b*across]=r[d+b];I[s+b*across]=m[d+b];}}
    }});}
 }
 static double K(int i)=>(i<N/2?i:i-N)*TAU/L;

 /* ---- particles ---- */
 static float[] x,y,z,px,py,pz;
 static int Wrap(int i)=>i&(N-1);
 static float Mod(float v){v=v%N;if(v<0)v+=N;return v>=N?0:v;}
 /** Cloud-in-cell density contrast + 1 into re. Particles are binned by x-plane, so slabs deposit without races. */
 static int[] order;static long[] planes;
 static void Bin(){
  int n=x.Length,T=64;var count=new int[T][];
  For(T,t=>{var c=new int[N];for(long i=(long)n*t/T;i<(long)n*(t+1)/T;i++)c[(int)x[i]&(N-1)]++;count[t]=c;});
  planes=new long[N+1];var at=new long[T][];for(int t=0;t<T;t++)at[t]=new long[N];
  long s=0;for(int p=0;p<N;p++){planes[p]=s;for(int t=0;t<T;t++){at[t][p]=s;s+=count[t][p];}}planes[N]=s;
  order??=new int[n];
  For(T,t=>{var a=at[t];for(long i=(long)n*t/T;i<(long)n*(t+1)/T;i++)order[a[(int)x[i]&(N-1)]++]=(int)i;});
 }
 static unsafe void Deposit(){
  Bin();Array.Clear(re);Array.Clear(im);long n=N;float m=1f*N*N*N/x.Length;
  for(int parity=0;parity<2;parity++)For(N/2,h2=>{int p=h2*2+parity;
   fixed(float* R=re)for(long q=planes[p];q<planes[p+1];q++){int i=order[q];
    int ix=(int)x[i],iy=(int)y[i],iz=(int)z[i];float fx=x[i]-ix,fy=y[i]-iy,fz=z[i]-iz;
    int jx=Wrap(ix+1),jy=Wrap(iy+1),jz=Wrap(iz+1);ix=Wrap(ix);iy=Wrap(iy);iz=Wrap(iz);
    float* A=R+ix*n*n,C=R+jx*n*n;
    float a=(1-fx)*(1-fy)*m,b=(1-fx)*fy*m,c=fx*(1-fy)*m,d=fx*fy*m;
    A[iy*n+iz]+=a*(1-fz);A[iy*n+jz]+=a*fz;A[jy*n+iz]+=b*(1-fz);A[jy*n+jz]+=b*fz;
    C[iy*n+iz]+=c*(1-fz);C[iy*n+jz]+=c*fz;C[jy*n+iz]+=d*(1-fz);C[jy*n+jz]+=d*fz;}});
 }
 static unsafe float Read(float* F,int i){long n=N;
  int ix=(int)x[i],iy=(int)y[i],iz=(int)z[i];float fx=x[i]-ix,fy=y[i]-iy,fz=z[i]-iz;
  int jx=Wrap(ix+1),jy=Wrap(iy+1),jz=Wrap(iz+1);ix=Wrap(ix);iy=Wrap(iy);iz=Wrap(iz);
  float* A=F+ix*n*n,C=F+jx*n*n;
  return (1-fx)*((1-fy)*(A[iy*n+iz]*(1-fz)+A[iy*n+jz]*fz)+fy*(A[jy*n+iz]*(1-fz)+A[jy*n+jz]*fz))
   +fx*((1-fy)*(C[iy*n+iz]*(1-fz)+C[iy*n+jz]*fz)+fy*(C[jy*n+iz]*(1-fz)+C[jy*n+jz]*fz));}
 static float[] kre,kim;
 /** Displacement-like field -i k/k^2 f(k) g for two axes packed in one complex transform (or one axis alone). */
 static void Gradient(int a,int b,Func<double,double> gain,bool window){
  long n=N;For(N,i=>{double kx=K(i);for(int j=0;j<N;j++){double ky=K(j);for(int k=0;k<N;k++){long s=(i*n+j)*n+k;double kz=K(k),k2=kx*kx+ky*ky+kz*kz;
   if(k2==0||i==N/2||j==N/2||k==N/2){re[s]=im[s]=0;continue;}
   double g=gain(k2)/k2;if(window)g*=Deconvolve(i)*Deconvolve(j)*Deconvolve(k);
   double ka=a==0?kx:a==1?ky:kz,kb=b<0?0:b==0?kx:b==1?ky:kz,R=kre[s]*g,I=kim[s]*g;
   // i*ka*F + i*(i*kb*F) = i*ka*F - kb*F
   re[s]=(float)(-ka*I-kb*R);im[s]=(float)(ka*R-kb*I);}}});
  Fft(true);
 }
 static double[] dec;static double Deconvolve(int i)=>dec[i];
 static unsafe void Kick(float k){ // p -= k * grad(phi0), lap(phi0) = 1.5 Om delta
  Deposit();Fft(false);float norm=1f/((float)N*N*N);
  For(N,i=>{long s=(long)i*N*N;for(long q=s;q<s+(long)N*N;q++){kre[q]=re[q]*norm;kim[q]=im[q]*norm;}});
  // phi0(k) = -1.5 Om delta/k^2; with lengths in cells the gradient carries (cells/Mpc)^1 from k and x in cells.
  double cell=L/N;Func<double,double> g=_=>-1.5*Om/cell;
  for(int pass=0;pass<2;pass++){Gradient(pass==0?0:2,pass==0?1:-1,g,true);
   For(256,t=>{fixed(float* R=re,I=im){long m=x.LongLength;for(long i=m*t/256;i<m*(t+1)/256;i++){
    if(pass==0){px[i]-=k*Read(R,(int)i);py[i]-=k*Read(I,(int)i);}else pz[i]-=k*Read(R,(int)i);}}});}
 }
 static void Drift(float d)=>For(256,t=>{long m=x.LongLength;for(long i=m*t/256;i<m*(t+1)/256;i++){x[i]=Mod(x[i]+d*px[i]);y[i]=Mod(y[i]+d*py[i]);z[i]=Mod(z[i]+d*pz[i]);}});
 static double Integral(double a,double b,Func<double,double> f){double s=0;for(int i=0;i<200;i++){double q=a+(i+.5)/200*(b-a);s+=f(q)*(b-a)/200;}return s;}

 /* ---- initial conditions ---- */
 static double Transfer(double k){ // Eisenstein & Hu (1998) no-wiggle form; k in 1/Mpc
  double om=Om*h*h,ob=Ob*h*h,fb=Ob/Om,th=2.7255/2.7,s=44.5*Math.Log(9.83/om)/Math.Sqrt(1+10*Math.Pow(ob,.75));
  double al=1-.328*Math.Log(431*om)*fb+.38*Math.Log(22.3*om)*fb*fb,G=Om*h*(al+(1-al)/(1+Math.Pow(.43*k*s,4)));
  double q=k*th*th/(G*h),l=Math.Log(2*Math.E+1.8*q),c=14.2+731/(1+62.5*q);return l/(l+c*q*q);}
 static double Power(double k)=>Math.Pow(k,ns)*Math.Pow(Transfer(k),2);
 static double Amplitude(){double R=8/h,s=0;for(int i=0;i<20000;i++){double lk=Math.Log(1e-5)+(i+.5)/20000*Math.Log(1e7),k=Math.Exp(lk),u=k*R,w=3*(Math.Sin(u)-u*Math.Cos(u))/(u*u*u);
   s+=Power(k)*w*w*k*k*k/(2*Math.PI*Math.PI)*Math.Log(1e7)/20000;}return sigma8*sigma8/s;}
 static void Initial(double a){
  long n=N;Array.Clear(im);
  For(N,i=>{var r=new Random(Seed+i*7919);for(long s=i*n*n;s<(i+1)*n*n;s+=2){double u=Math.Sqrt(-2*Math.Log(1-r.NextDouble())),v=TAU*r.NextDouble();re[s]=(float)(u*Math.Cos(v));re[s+1]=(float)(u*Math.Sin(v));}});
  Fft(false);double A=Amplitude(),V=L*L*L,norm=1/Math.Pow(N,1.5); // white noise -> delta(k): sqrt(P/V) per mode
  var lut=new double[4096];double kmax=Math.PI*N/L*1.8;for(int i=1;i<4096;i++)lut[i]=Math.Sqrt(A*Power(i*kmax/4096)/V)*norm;
  For(N,i=>{for(int j=0;j<N;j++)for(int k=0;k<N;k++){long s=(i*n+j)*n+k;double q=Math.Sqrt(K(i)*K(i)+K(j)*K(j)+K(k)*K(k))/kmax*4096;int t=Math.Min(4094,(int)q);double f=q-t,w=t==0?lut[1]*q:lut[t]+(lut[t+1]-lut[t])*f;
   kre[s]=(float)(re[s]*w);kim[s]=(float)(im[s]*w);}});
  double D0=Growth(1),D=Growth(a)/D0,dD=(Growth(a*1.001)-Growth(a*.999))/D0/(.002*a),cell=L/N;float d=(float)(D/cell),p=(float)(a*a*a*E(a)*dD/cell);
  int c=(int)(n*n*n);x=new float[c];y=new float[c];z=new float[c];px=new float[c];py=new float[c];pz=new float[c];
  for(int pass=0;pass<2;pass++){Gradient(pass==0?0:2,pass==0?1:-1,_=>1,false); // psi = i k/k^2 delta
   For(N,i=>{for(int j=0;j<N;j++)for(int k=0;k<N;k++){long s=(i*n+j)*n+k;
    if(pass==0){x[s]=Mod(i+d*re[s]);px[s]=p*re[s];y[s]=Mod(j+d*im[s]);py[s]=p*im[s];}else{z[s]=Mod(k+d*re[s]);pz[s]=p*re[s];}}});}
 }

 static double Sum(Func<int,double> f){var part=new double[N];For(N,i=>part[i]=f(i));return part.Sum();}
 static double Variance()=>Sum(i=>{double s=0;for(long q=(long)i*N*N;q<(long)(i+1)*N*N;q++)s+=(re[q]-1)*(re[q]-1.0);return s;})/((double)N*N*N);

 static void Main(string[] args){
  N=int.Parse(args[0]);L=double.Parse(args[1]);int steps=int.Parse(args[2]);string dir=args[3];Directory.CreateDirectory(dir);
  var clock=Stopwatch.StartNew();Plan();int total=N*N*N;re=new float[total];im=new float[total];kre=new float[total];kim=new float[total];
  dec=new double[N];for(int i=0;i<N;i++){double u=Math.PI*(i<N/2?i:i-N)/N,s=u==0?1:Math.Sin(u)/u;dec[i]=1/Math.Pow(s,2);} // one CIC window
  double a=.05,da=(1-a)/steps;Initial(a);Console.WriteLine($"initial {clock.Elapsed.TotalSeconds:f0}s");
  for(int s=0;s<steps;s++){double b=a+da,m=(a+b)/2;
   Kick((float)Integral(a,m,q=>1/(q*q*E(q))));Drift((float)Integral(a,b,q=>1/(q*q*q*E(q))));
   Kick((float)Integral(m,b,q=>1/(q*q*E(q))));a=b;
   if(s%5==0||s==steps-1){Deposit();Console.WriteLine($"step {s+1}/{steps} a {a:f3} sigma(cell) {Math.Sqrt(Variance()):f3} {clock.Elapsed.TotalSeconds:f0}s");}}
  Export(dir,steps,clock);
 }

 /* ---- export ----
  web.bin, little endian: C^3 chunks, each a run of 8-byte records sorted by a random number u:
   uint16 x,y,z within the chunk; uint8 log2(density)*12+64; uint8 random.
  A particle is kept when u < p(r), p = min(1,(near/r)^fall) about the centre. A prefix of a chunk is therefore a fair
  sample at any lower rate q, with weight 1/min(q,p). The last nine runs repeat the sparsest part for distant views: eight half-box octants, then the whole box. web.json holds offsets and, per chunk, prefix counts for 33 rates. */
 static void Export(string dir,int steps,Stopwatch clock){
  const int C=8,Q=33;double cell=L/N,near=55,fall=1.75;long n=N;
  // Density at the particles: the mesh field itself (about 1.5 Mpc resolution).
  Deposit();var rho=new float[x.Length];unsafe{For(256,t=>{fixed(float* R=re){long m=x.LongLength;for(long i=m*t/256;i<m*(t+1)/256;i++)rho[i]=Read(R,(int)i);}});}
  // The quasar's place: a dense node where filaments meet (bright quasars live in rich surroundings).
  int[] best=new int[3];double score=-1;int R1=(int)Math.Round(20/cell),R0=(int)Math.Round(4/cell);
  double Mean(int i,int j,int k,int r){double s=0;int c=0;int st=Math.Max(1,r/5);for(int u=-r;u<=r;u+=st)for(int v=-r;v<=r;v+=st)for(int w=-r;w<=r;w+=st)if(u*u+v*v+w*w<=r*r){s+=re[((long)Wrap(i+u)*n+Wrap(j+v))*n+Wrap(k+w)];c++;}return s/c;}
  var gate=new object();int g=N/64;For(64,i=>{for(int j=0;j<64;j++)for(int k=0;k<64;k++){double s0=Mean(i*g,j*g,k*g,R0);if(s0<8)continue;double s1=s0*Mean(i*g,j*g,k*g,R1);if(s1>score)lock(gate)if(s1>score){score=s1;best=new[]{i*g,j*g,k*g};}}});
  Console.WriteLine($"centre at {string.Join(',',best)} score {score:f2}");
  float half=N/2f;int cs=N/C;
  var keep=new System.Collections.Generic.List<(float u,ulong rec)>[C*C*C];for(int i=0;i<keep.Length;i++)keep[i]=new();
  var locks=keep.Select(_=>new object()).ToArray();
  For(256,t=>{var r=new Random(Seed^(t*104729));var local=new System.Collections.Generic.List<(float,ulong)>[C*C*C];long m=x.LongLength;
   for(long i=m*t/256;i<m*(t+1)/256;i++){
    float X=Mod(x[i]-best[0]+half),Y=Mod(y[i]-best[1]+half),Z=Mod(z[i]-best[2]+half); // centre of the box
    double rr=Math.Sqrt((X-half)*(X-half)+(Y-half)*(Y-half)+(Z-half)*(Z-half))*cell,p=Math.Min(1,Math.Pow(near/Math.Max(rr,1),fall));float u=r.NextSingle();
    if(u>=p)continue;
    int cx=Math.Min(C-1,(int)(X/cs)),cy=Math.Min(C-1,(int)(Y/cs)),cz=Math.Min(C-1,(int)(Z/cs)),c=(cx*C+cy)*C+cz;
    ulong q(float v,int k)=>(ulong)Math.Clamp((int)((v-k*cs)/cs*65535f+.5f),0,65535);
    ulong d=(ulong)Math.Clamp((int)Math.Round(Math.Log2(Math.Max(rho[i],.03))*12+64),0,255);
    (local[c]??=new()).Add((u,q(X,cx)|q(Y,cy)<<16|q(Z,cz)<<32|d<<48|(ulong)r.Next(256)<<56));}
   for(int c=0;c<local.Length;c++)if(local[c]!=null)lock(locks[c])keep[c].AddRange(local[c]);});
  var rates=Enumerable.Range(0,Q).Select(i=>Math.Pow(2,-(Q-1-i)/4.0)).ToArray();
  // The same random order over the whole box, for distant views: every particle with u < far, a fair sample everywhere.
  const float far=.0115f;var whole=new System.Collections.Generic.List<(float u,ulong rec)>[9];for(int i=0;i<9;i++)whole[i]=new();
  long at=0;using var f=File.Create(Path.Combine(dir,"web.bin"));using var w=new BinaryWriter(f);var chunks=new System.Text.StringBuilder();
  foreach(var list in keep){list.Sort();var counts=new int[Q];for(int i=0,e=0;e<Q;e++){while(i<list.Count&&list[i].u<rates[e])i++;counts[e]=i;}
   int ci=keep.ToList().IndexOf(list),ax=ci/C/C,ay=ci/C%C,az=ci%C;foreach(var v in list){w.Write(v.rec);if(v.u<far){ulong m(int k,int a)=>(ulong)((a%4*65535L+(long)(v.rec>>(16*k)&0xffff))/4);whole[ax/4*4+ay/4*2+az/4].Add((v.u,m(0,ax)|m(1,ay)<<16|m(2,az)<<32|v.rec&0xffffUL<<48));}if(v.u<far/8){ulong m(int k,int a)=>(ulong)((a*65535L+(long)(v.rec>>(16*k)&0xffff))/C);whole[8].Add((v.u,m(0,ax)|m(1,ay)<<16|m(2,az)<<32|v.rec&0xffffUL<<48));}}chunks.Append(chunks.Length==0?"":",").Append($"[{at},{string.Join(',',counts)}]");at+=list.Count;}
  string distant="["+string.Join(',',whole.Select(part=>{part.Sort();var all=new int[Q];for(int i=0,e=0;e<Q;e++){while(i<part.Count&&part[i].u<rates[e])i++;all[e]=i;}
   foreach(var v in part)w.Write(v.rec);var row=$"[{at},{string.Join(',',all)}]";at+=part.Count;return row;}))+"]";
  File.WriteAllText(Path.Combine(dir,"web.json"),"{\"box\":"+L+",\"chunks\":"+C+",\"grid\":"+N+",\"near\":"+near+",\"fall\":"+fall+",\"count\":"+at+",\"steps\":"+steps+",\"seed\":"+Seed+",\"centreScore\":"+score.ToString("f2")+
   ",\"cosmology\":{\"Om\":.315,\"h\":.674,\"sigma8\":.811,\"ns\":.965}".Replace(":.",":0.")+",\"far\":.0115,\"distant\":".Replace(":.",":0.")+distant+",\"index\":["+chunks+"]}");
  // A 16 Mpc slice for inspection.
  int S=1024;var img=new float[S*S];for(long i=0;i<x.LongLength;i++){float Z=Mod(z[i]-best[2]+half)-half;if(Math.Abs(Z)*cell<8){int X=(int)(Mod(x[i]-best[0]+half)/N*S),Y=(int)(Mod(y[i]-best[1]+half)/N*S);img[Y*S+X]++;}}
  using(var o=File.Create(Path.Combine(dir,"slice.f32")))o.Write(System.Runtime.InteropServices.MemoryMarshal.AsBytes<float>(img));
  Console.WriteLine($"{at} particles, {at*8/1e6:f0} MB, {clock.Elapsed.TotalSeconds:f0}s");
 }
}
