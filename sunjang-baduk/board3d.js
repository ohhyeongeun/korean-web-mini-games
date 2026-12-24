/* SunjangBaduk projected 3D reconstruction. Geometry and ornament are original. */
(function (G) {
  'use strict';
  const N=19, H=10.40, D=10.36, CAMERA=43, TAU=Math.PI*2;
  const DEFAULT_YAW=-0.56, DEFAULT_TILT=0.98;
  const DEFAULT_STARS=[[3,3],[6,3],[9,3],[12,3],[15,3],[3,6],[15,6],[3,9],[9,9],[15,9],[3,12],[15,12],[3,15],[6,15],[9,15],[12,15],[15,15]];
  const xy=i=>[i%N-9,Math.floor(i/N)-9];
  const clamp=(a,min,max)=>Math.min(max,Math.max(min,a));
  const rand=i=>{const r=Math.sin(i*182.1109+53.91)*43963.9832;return r-Math.floor(r);};
  const ring=(x,z,r,h,n=28)=>Array.from({length:n},(_,i)=>{const a=i*TAU/n;return [x+r*Math.cos(a),z+r*Math.sin(a),h];});
  function create(canvas){
    const g=canvas.getContext('2d');
    if(!g) throw new Error('Canvas 2D context is required');
    let yaw=DEFAULT_YAW, tilt=DEFAULT_TILT, opened=false, frame=null;
    function camera(){
      const rect=canvas.getBoundingClientRect();
      const w=rect.width||canvas.width||1, h=rect.height||canvas.height||1;
      const cy=Math.cos(yaw), sy=Math.sin(yaw), ct=Math.cos(tilt), st=Math.sin(tilt);
      function bare(p){
        const u=cy*p[0]-sy*p[1], v=sy*p[0]+cy*p[1], b=p[2];
        const depth=ct*v+st*b,k=CAMERA/(CAMERA-depth);
        return [u*k,(st*v-ct*b)*k,depth];
      }
      const points=[];
      for(const x of [-H,H]) for(const z of [-D,D]) for(const t of [-5.42,.48]) points.push(bare([x,z,t]));
      if(opened) for(const x of [-6.3,6.3]) for(const z of [-D-2.55,D+2.55]) points.push(bare([x,z,-2]));
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...ys),b=Math.max(...ys);
      const m=Math.min(w,h)*.060, f=Math.min((w-2*m)/(r-l),(h-2*m)/(b-t));
      return {w,h,rect,cy,sy,ct,st,bare,f,ox:(w-(r+l)*f)/2,oy:(h-(t+b)*f)/2};
    }
    function pt(p){
      const a=frame.bare(p);
      return [frame.ox+frame.f*a[0],frame.oy+frame.f*a[1]];
    }
    function path(ps,close=true){
      g.beginPath();
      for(let i=0;i<ps.length;i++){const p=pt(ps[i]);i?g.lineTo(...p):g.moveTo(...p);}
      if(close)g.closePath();
    }
    function fill(ps,c){path(ps);g.fillStyle=c;g.fill();}
    function line(ps,c,w,close=false){path(ps,close);g.strokeStyle=c;g.lineWidth=w;g.stroke();}
    function grad(a,b,color){
      const t=g.createLinearGradient(...pt(a),...pt(b));color.forEach(x=>t.addColorStop(...x));return t;
    }
    const top=(x,z,h=0)=>[x,z,h];
    function topRect(w,d,h=0){return [top(-w,-d,h),top(w,-d,h),top(w,d,h),top(-w,d,h)];}
    function topPaint(){
      const q=topRect(H,D);
      fill(q,grad([-H,-D,0],[H,D,0],[[0,'#8a4931'],[.38,'#773a28'],[.72,'#683221'],[1,'#54291e']]));
      g.save();path(q);g.clip();
      for(let i=0;i<80;i++){
        const z=-D+rand(i)*D*2, ps=[];
        for(let j=0;j<=22;j++)ps.push([-H+j*H/11,z+.035*Math.sin(j*.48+i)+.017*Math.sin(j*1.41+i),0]);
        line(ps,i%4?'#d7945b22':'#29140e37',Math.max(.34,frame.f*(.014+rand(i+711)*.018)));
      }
      g.restore();
      line(topRect(H-.085,D-.085),'#edb171a8',Math.max(.55,frame.f*.061),true);
      line(topRect(H-.44,D-.44),'#3f2118',Math.max(.5,frame.f*.05),true);
      line(topRect(H-.54,D-.54),'#cc8b5d7a',Math.max(.55,frame.f*.037),true);
      for(let i=-9;i<=9;i++){
        const strong=i===-9||i===9;
        line([[i,-9,.008],[i,9,.008]],strong?'#f1deb1':'#e4cea4',Math.max(.52,frame.f*(strong?.043:.031)));
        line([[-9,i,.008],[9,i,.008]],strong?'#f1deb1':'#e4cea4',Math.max(.52,frame.f*(strong?.043:.031)));
      }
    }
    function flower(x,z,center){
      const h=.018, ink=center?'#ffe6a8':'#f8d89d';
      fill(ring(x,z,.256,h,16),'#663226');
      line(ring(x,z,.242,h,18),'#c99f6d',Math.max(.46,frame.f*.027),true);
      for(let j=0;j<6;j++){
        const a=j*TAU/6;
        fill(ring(x+Math.cos(a)*.125,z+Math.sin(a)*.125,.063,h,9),ink);
      }
      fill(ring(x,z,.066,h,10),'#fff2d2');
    }
    function face(side){
      const isEnd=side===0||side===2;
      const w=isEnd?H:D, h=isEnd?D:H;
      return {w,h, side, at(u,t,n=0){switch(side){case 0:return [u,-h-n,t];case 1:return [h+n,u,t];case 2:return [u,h+n,t];default:return [-h-n,u,t];}}};
    }
    function sidePaint(face){
      const {w,at,side}=face;
      const isDrawer=side===0||side===2, L=-w, R=w;
      const tone=side===2?'#5d3023':side===1?'#45261d':side===3?'#573025':'#683728';
      const border=side===1?'#d1915f94':'#ecbc83a0';
      const poly=(a,c,n=0)=>fill(a.map(p=>at(p[0],p[1],n)),c);
      const stroke=(a,c,b=.03,n=0,close=false)=>line(a.map(p=>at(p[0],p[1],n)),c,Math.max(.42,frame.f*b),close);
      const block=(l,r,lo,hi,c,n=0)=>poly([[l,hi],[r,hi],[r,lo],[l,lo]],c,n);
      const arch=[];
      for(let j=0;j<=30;j++){const a=Math.PI*j/30;arch.push([7.02*Math.cos(a),-5.39+2.29*Math.pow(Math.sin(a),.56)]);}
      const base=[[L,0],[R,0],[R,-5.36],[7.02,-5.36],...arch,[-7.02,-5.36],[L,-5.36]];
      poly(base,grad(at(L,0),at(R,-5),[[0,tone],[.54,'#703b2b'],[1,'#40241b']]));
      g.save();path(base.map(p=>at(p[0],p[1])));g.clip();
      for(let i=0;i<38;i++){
        const t=-5.4+rand(i+side*73)*5.4, a=[];
        for(let j=0;j<=18;j++)a.push([L+j*(R-L)/18,t+.021*Math.cos(j*.52+i)]);
        stroke(a,i%5?'#ecac742b':'#160a0953',.024,.004);
      }
      g.restore();
      stroke([[L,0],[R,0]],'#e6a36b',.051);
      block(L,R,-.58,-.22,'#3e2118');
      stroke([[L,-.62],[R,-.62]],border,.038);
      stroke([[L,-.95],[R,-.95]],'#d49c6c91',.036);
      const innerArch=arch.map(([x,t])=>[x*1.038,t+.18]);
      stroke(innerArch,'#2b170f',.12,.012);
      stroke(innerArch,'#d69a62a6',.034,.02);
      for(const sign of [-1,1]){
        const u=sign*(w-1.27);
        block(u-.92,u+.92,-5.2,-3.58,'#442219');
        stroke([[u-.8,-3.8],[u+.8,-3.8],[u+.8,-5],[u-.8,-5]],border,.034,.03,true);
        for(const v of [-.52,0,.52]) poly([[u+v,-4.05],[u+v+.18,-4.40],[u+v,-4.75],[u+v-.18,-4.40]],'#e6bc87',.039);
        stroke([[sign*(w-.29),-.72],[sign*(w-.29),-5.17]],'#e5a97497',.043);
      }
      function panel(n,l,r,lo,hi,ornament=true){
        block(l,r,lo,hi,'#321a15',n);
        block(l+.15,r-.15,lo+.12,hi-.12,grad(at(l,hi,n),at(r,lo,n),[[0,'#7d412e'],[1,'#4c251b']]),n+.007);
        stroke([[l+.17,hi-.15],[r-.17,hi-.15],[r-.17,lo+.15],[l+.17,lo+.15]],border,.035,n+.016,true);
        if(!ornament)return;
        const a=lo+.2,b=hi-.2,m=(a+b)/2, k=(r-l-1.12)/Math.ceil((r-l)/.85);
        for(let u=l+.55;u<r-.52;u+=k){
          const diamond=[[u,m+.43],[u+.36,m],[u,m-.43],[u-.36,m]];
          poly(diamond,'#dcb988',n+.024);
          poly(diamond.map(([kx,ky])=>[u+(kx-u)*.76,m+(ky-m)*.72]),'#584d36',n+.028);
          poly([[u,m+.24],[u+.148,m],[u,m-.24],[u-.148,m]],'#e9d4a5',n+.03);
        }
        stroke([[l+.34,hi-.28],[r-.34,hi-.28]],'#b47d51b0',.03,n+.021);
        stroke([[l+.34,lo+.27],[r-.34,lo+.27]],'#b47d51b0',.03,n+.021);
      }
      if(isDrawer){
        panel(.006,-w+.55,-6.46,-2.93,-1.05);
        panel(.006,6.46,w-.55,-2.93,-1.05);
        if(opened){
          block(-6.32,6.32,-2.85,-1.12,'#160e0c',.035);
          for(const s of [-1,1]){
            const x=s*6.19;
            fill([at(x,-1.26,.035),at(x,-1.26,2.48),at(x,-2.8,2.48),at(x,-2.8,.035)],'#6f3e2b');
          }
          fill([at(-6.19,-2.67,.036),at(6.19,-2.67,.036),at(6.19,-2.67,2.46),at(-6.19,-2.67,2.46)],
            grad(at(-6,-2.67,.037),at(4,-2.67,2.46),[[0,'#2c1a13'],[.55,'#633526'],[1,'#8d4e32']]));
        }
        const n=opened?2.53:.055;
        panel(n,-6.32,6.32,-2.85,-1.12);
        block(-.62,.62,-2.51,-1.47,'#633526',n+.04);
        stroke([[-.37,-1.92],[-.30,-2.24],[0,-2.38],[.30,-2.24],[.37,-1.92]],'#f2c987',.09,n+.07);
      }else{
        panel(.024,-w+.56,w-.56,-2.94,-1.04);
      }
    }
    function stone(x,z,color,ghost=false){
      const p=pt([x,z,.205]);
      const px=pt([x+.445,z,.205]),pz=pt([x,z+.445,.205]);
      const r=Math.max(2,Math.max(Math.hypot(px[0]-p[0],px[1]-p[1]),Math.hypot(pz[0]-p[0],pz[1]-p[1])));
      g.save();
      if(ghost)g.globalAlpha=.48;
      else fill(ring(x+.045,z+.066,.464,.014,21),'#130a08a0');
      const t=g.createRadialGradient(p[0]-r*.35,p[1]-r*.40,r*.024,p[0]+r*.08,p[1]+r*.15,r*1.12);
      if(color===1){
        t.addColorStop(0,'#667073');t.addColorStop(.37,'#303436');t.addColorStop(.80,'#111417');t.addColorStop(1,'#06090a');
      }else{
        t.addColorStop(0,'#fffff4');t.addColorStop(.54,'#f2e6cf');t.addColorStop(.85,'#cfb99a');t.addColorStop(1,'#928370');
      }
      const a=[];
      const aTop=ring(x,z,.441,.25,32), aLow=ring(x,z,.468,.084,32);
      for(let i=0;i<aTop.length;i++){
        const topPoint=aTop[i], lowerPoint=aLow[i];
        const k=clamp(.45+.5*Math.sin(i*TAU/aTop.length+yaw),0,1);
        a.push(topPoint.map((v,j)=>v*(1-k)+lowerPoint[j]*k));
      }
      fill(a,t);
      line(a,color===1?'#151b1cd1':'#73614992',Math.max(.38,frame.f*.029),true);
      g.restore();
    }
    function draw(state={}){
      frame=camera();
      const {w,h,cy,sy,ct,st}=frame;
      g.save();g.setTransform((canvas.width||w)/w,0,0,(canvas.height||h)/h,0,0);
      const bg=g.createRadialGradient(w*.46,h*.32,0,w*.47,h*.46,Math.max(w,h)*.72);
      bg.addColorStop(0,'#332a25');bg.addColorStop(.54,'#241e1a');bg.addColorStop(1,'#171311');
      g.fillStyle=bg;g.fillRect(0,0,w,h);
      // Layered translucent ground shapes are aligned with the actual camera.
      for(let j=0;j<11;j++){
        const shadow=topRect(H+1.6-j*.121,D+1.55-j*.115,-5.43).map(([x,z,t])=>[x+.20,z+.23,t]);
        fill(shadow,j<5?'#0806050b':'#08060513');
      }
      const cam=[CAMERA*sy*ct,CAMERA*cy*ct,CAMERA*st];
      const all=[face(0),face(1),face(2),face(3)].filter(f=>[cam[1]<-D,cam[0]>H,cam[1]>D,cam[0]<-H][f.side]);
      all.sort((a,b)=>frame.bare(a.at(0,-2))[2]-frame.bare(b.at(0,-2))[2]);
      if(opened) for(const k of [0,2]) if(!all.some(f=>f.side===k)){
        const {at}=face(k), n0=.05, n1=2.53;
        const floor=[at(-6.19,-2.67,n0),at(6.19,-2.67,n0),at(6.19,-2.67,n1),at(-6.19,-2.67,n1)];
        fill(floor,grad(at(-6,-2.67,n0),at(4,-2.67,n1),[[0,'#352117'],[1,'#804731']]));
        for(const u of [-6.19,6.19]){
          fill([at(u,-2.67,n0),at(u,-2.67,n1),at(u,-1.23,n1),at(u,-1.23,n0)],'#8c5237');
          line([at(u,-1.23,n0),at(u,-1.23,n1)],'#d18255',Math.max(.55,frame.f*.065));
        }
        fill([at(-6.32,-2.67,n1),at(6.32,-2.67,n1),at(6.32,-1.17,n1),at(-6.32,-1.17,n1)],'#74402e');
        line([at(-6.32,-1.17,n1),at(6.32,-1.17,n1)],'#d69d66',Math.max(.49,frame.f*.085));
      }
      all.forEach(sidePaint);
      topPaint();
      const markers=state.stars??DEFAULT_STARS;
      for(const cell of markers){
        const p=Array.isArray(cell)?cell:xy(cell); if(p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0&&n<19)) flower(p[0]-9,p[1]-9,p[0]===9&&p[1]===9);
      }
      const board=state.board??[], pieces=[];
      for(let i=0;i<Math.min(board.length,N*N);i++)if(board[i]===1||board[i]===2){const [x,z]=xy(i);pieces.push({x,z,c:board[i],depth:frame.bare([x,z,0])[2]});}
      const v=state.hover;
      if(state.canAct&&Number.isInteger(v)&&v>=0&&v<361&&!board[v]){
        const [x,z]=xy(v);pieces.push({x,z,c:state.turn===1?1:2,ghost:true,depth:frame.bare([x,z,0])[2]});
      }
      pieces.sort((a,b)=>a.depth-b.depth).forEach(item=>stone(item.x,item.z,item.c,item.ghost));
      if(Number.isInteger(state.last)&&state.last>=0&&state.last<361){
        const [x,z]=xy(state.last);
        line(ring(x,z,.166,.259,21),'#612d22a0',Math.max(.9,frame.f*.128),true);
        line(ring(x,z,.166,.269,21),'#ffd693',Math.max(.85,frame.f*.074),true);
      }
      if(Number.isInteger(state.focus)&&state.focus>=0&&state.focus<361){
        const [x,z]=xy(state.focus), mark=ring(x,z,.53,.292,22);
        line(mark,'#182129',Math.max(1.15,frame.f*.118),true);
        line(mark,'#9ce9ff',Math.max(.7,frame.f*.061),true);
      }
      g.restore();
    }
    function hitTest(clientX,clientY){
      const a=camera();
      const bx=(clientX-a.rect.left-a.ox)/a.f, by=(clientY-a.rect.top-a.oy)/a.f;
      const z=by/(a.st+by*a.ct/CAMERA), x=bx*(1-z*a.ct/CAMERA);
      const u=a.cy*x+a.sy*z, v=-a.sy*x+a.cy*z;
      if(!Number.isFinite(u)||!Number.isFinite(v)||Math.abs(u)>9.49||Math.abs(v)>9.49) return -1;
      const i=Math.round(u),j=Math.round(v);
      return (i-u)**2+(j-v)**2<=.56**2?(j+9)*N+i+9:-1;
    }
    return {draw,hitTest,
      orbit(deltaYaw=0,deltaTilt=0){if(Number.isFinite(deltaYaw))yaw=(yaw+deltaYaw)%TAU;if(Number.isFinite(deltaTilt))tilt=clamp(tilt+deltaTilt,.67,1.49);},
      reset(){yaw=DEFAULT_YAW;tilt=DEFAULT_TILT;},
      drawerToggle(){opened=!opened;return opened;},
      projectPoint(index){if(!Number.isInteger(index)||index<0||index>=N*N)return null;frame=camera();const [x,z]=xy(index), [a,b]=pt([x,z,0]);return {x:a,y:b};}
    };
  }
  G.Sunjang3D=Object.freeze({create});
})(globalThis);
