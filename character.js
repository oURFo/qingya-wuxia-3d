import * as T from './vendor/three.module.min.js';

export function createCharacter(fabric) {
  const root = new T.Group();
  const torso = new T.Group();
  torso.position.y = 1.12;
  root.add(torso);
  const material = (color, options = {}) => new T.MeshStandardMaterial({color, roughness:.67, ...options});
  const ink = material(0x222e39);
  const jade = material(0xaaccb6, {map:fabric, emissive:0x87988c, emissiveMap:fabric, emissiveIntensity:.35});
  const coat = material(0xa0b2c0, {map:fabric, emissive:0x788894, emissiveMap:fabric, emissiveIntensity:.32});
  const ivory = material(0xbcad91);
  const gold = material(0xb7924d, {metalness:.58, roughness:.37});
  const skin = material(0xc79070);
  const ear = material(0x975746);
  const lip = material(0x82493f);
  const hair = material(0x191719, {roughness:.38});
  const strand = material(0x2a2325, {roughness:.44});
  const leather = material(0x292120);
  const steel = material(0xbdcfd7, {metalness:.62, roughness:.25});
  const gemstone = material(0x569e81, {roughness:.25});
  const white = material(0xcdb9a0);
  const iris = material(0x39291e);
  const sphere = new T.SphereGeometry(1,28,20);

  function mesh(parent, geometry, mat) {
    const result = new T.Mesh(geometry, mat);
    parent.add(result);
    return result;
  }
  function ell(parent, mat, x,y,z, rx,ry,rz) {
    const result = mesh(parent,sphere,mat);
    result.position.set(x,y,z);
    result.scale.set(rx,ry,rz);
    return result;
  }
  function tube(parent, mat, points, radius) {
    const curve = new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
    return mesh(parent,new T.TubeGeometry(curve,24,radius,8,false),mat);
  }
  function segment(parent, mat, from, to, top, bottom, flatten = 1) {
    const a = new T.Vector3(...from);
    const b = new T.Vector3(...to);
    const delta = b.clone().sub(a);
    const part = mesh(parent,new T.CylinderGeometry(top,bottom,delta.length(),24,4),mat);
    part.position.copy(a).lerp(b,.5);
    part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    part.scale.z = flatten;
    return part;
  }
  function surface(parent, mat, rows, columns, sample) {
    const positions=[], uvs=[], faces=[];
    for(let j=0;j<=rows;j++) {
      for(let i=0;i<=columns;i++) {
        positions.push(...sample(i/columns,j/rows));
        uvs.push(i/columns,1-j/rows);
        if(i<columns && j<rows) {
          const id=j*(columns+1)+i;
          faces.push(id,id+1,id+columns+1,id+1,id+columns+2,id+columns+1);
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();
    return mesh(parent,geometry,mat);
  }

  ell(torso,ink,0,.235,0,.235,.31,.121);
  ell(torso,jade,0,.215,.046,.206,.273,.101);
  ell(torso,ivory,0,.42,.075,.106,.105,.067);
  segment(torso,skin,[0,.434,0],[0,.59,0],.074,.082);
  tube(torso,ivory,[[-.104,.475,.09],[-.073,.41,.142],[.056,.288,.147]],.017);
  tube(torso,ivory,[[.103,.473,.09],[.066,.394,.143],[-.091,.252,.149]],.019);
  tube(torso,gold,[[.144,.465,.053],[.183,.367,.114],[.148,.20,.133],[.102,.085,.109]],.008);
  tube(torso,gold,[[-.144,.465,.053],[-.188,.365,.108],[-.147,.212,.130],[-.116,.094,.106]],.008);

  const head = new T.Group();
  head.position.set(0,.622,.014);
  torso.add(head);
  const profile = [
    [-.104,.014,.036,.040],[-.091,.061,.066,.027],[-.064,.092,.082,.012],
    [-.021,.113,.096,.005],[.029,.117,.100,0],[.078,.107,.094,-.003],
    [.117,.080,.077,-.008],[.143,.041,.046,-.010],[.153,.001,.001,-.013]
  ];
  surface(head,skin,40,60,(u,v) => {
    const row = v*(profile.length-1);
    const i=Math.min(profile.length-2,Math.floor(row));
    const [y,x,z,offset] = profile[i].map((value,k)=>T.MathUtils.lerp(value,profile[i+1][k],row-i));
    const a=u*Math.PI*2;
    return [Math.sin(a)*x,y,Math.cos(a)*z+offset];
  });
  ell(head,skin,0,-.013,.101,.021,.042,.025);
  ell(head,skin,0,-.036,.108,.024,.014,.027);
  tube(head,lip,[[-.031,-.064,.093],[0,-.067,.103],[.031,-.063,.093]],.0032);
  for(const side of [-1,1]) {
    ell(head,skin,side*.111,.001,-.004,.025,.044,.019).rotation.z=-side*.16;
    ell(head,ear,side*.120,.004,.010,.010,.024,.005);
    ell(head,hair,side*.048,.009,.093,.034,.015,.010);
    ell(head,white,side*.048,.009,.101,.028,.010,.005);
    ell(head,iris,side*.045,.010,.105,.010,.010,.004);
    ell(head,hair,side*.045,.010,.108,.005,.007,.002);
    tube(head,hair,[[side*.018,.036,.098],[side*.049,.041,.102],[side*.081,.035,.083]],.006);
  }
  surface(head,hair,22,64,(u,v)=>{
    const a=u*Math.PI*2;
    const stop=1.75-.78*Math.cos(a);
    const b=.002+v*stop;
    return [Math.sin(a)*.124*Math.sin(b),.028+.134*Math.cos(b),-.013+Math.cos(a)*.126*Math.sin(b)];
  }).material.side=T.DoubleSide;
  for(let i=0;i<8;i++) {
    const x=(i-3.5)*.024;
    tube(head,i%2?hair:strand,[[x*.4,.149,-.046],[x,.125,.047],[x*1.17,.091,.085],[x*1.31,.049,.082]],.008+i*.00045);
  }
  ell(head,hair,0,.155,-.070,.060,.063,.059);
  ell(head,gold,0,.174,-.022,.034,.020,.009);
  ell(head,gemstone,0,.177,-.012,.015,.012,.006);
  const ponytail = new T.Group();
  ponytail.position.set(0,.166,-.099);
  head.add(ponytail);
  for(let i=0;i<9;i++) {
    const x=(i-4)*.008;
    tube(ponytail,i%3?hair:strand,[[x,0,0],[x*1.4,.009,-.079],[x*1.6,-.119,-.155],[x*1.3+.024,-.255,-.190],[x+.07,-.356,-.245]],.008+(4-Math.abs(i-4))*.0025);
  }

  const skirts=[];
  for(const [start,width,length,mat,flare] of [
    [-.18,1.34,.77,ivory,.32],[-1.3,2.56,.84,jade,.38],
    [.23,2.68,.86,coat,.46],[2.66,2.3,.87,coat,.44],[-1.65,1.47,.80,coat,.41]
  ]) {
    mat.side=T.DoubleSide;
    const panel=new T.Group();
    torso.add(panel);
    skirts.push(panel);
    const shape=(u,v)=>{
      const a=start+width*u;
      const r=.165+flare*v*v+Math.sin(u*width*13)*(.006+.025*v);
      const y=.052-v*length+(Math.cos(u*Math.PI*2)*.07+.028*Math.sin(a*3))*v*v;
      return [Math.sin(a)*r,y,Math.cos(a)*r*.70-.059*v*v];
    };
    surface(panel,mat,24,42,shape);
    for(const u of [0,1]) tube(panel,gold,Array.from({length:9},(_,i)=>shape(u,i/8)),.005);
    tube(panel,gold,Array.from({length:29},(_,i)=>shape(i/28,.98)),.0045);
  }
  ell(torso,leather,0,.054,0,.185,.070,.130);
  for(const y of [.013,.042,.084]) {
    tube(torso,gold,Array.from({length:33},(_,i)=>{
      const a = i/32 * Math.PI*2;
      return [.185*Math.sin(a),y,.133*Math.cos(a)];
    }),.006);
  }
  ell(torso,gold,0,.051,.142,.052,.034,.015);
  ell(torso,gemstone,0,.051,.157,.023,.018,.007);
  tube(torso,gold,[[-.09,.038,.131],[-.075,-.038,.16],[-.044,-.085,.177]],.005);
  const ring=mesh(torso,new T.TorusGeometry(.032,.008,12,32),gemstone);
  ring.position.set(-.042,-.113,.176);
  for(let i=0;i<8;i++) {
    const x=-.061+i*.005;
    tube(torso,jade,[[x,-.145,.174],[x-.002,-.192,.183],[x-.011,-.251,.19]],.003);
  }

  for(const side of [-1,1]) {
    const x=side*.12;
    segment(root,ink,[x,.54,0],[x*1.23,.19,0],.066,.085);
    segment(root,leather,[x*1.27,.30,0],[x*1.33,.067,.019],.053,.070);
    ell(root,leather,x*1.35,.045,.067,.073,.042,.135);
    ell(root,ink,x*1.35,.016,.070,.073,.016,.133);
    tube(root,gold,[[x*1.21,.27,.057],[x*1.33,.222,.072],[x*1.46,.26,.056]],.006);
  }

  const arms=[];
  for(const side of [-1,1]) {
    const arm = new T.Group();
    arm.position.set(side*.203,.368,0);
    torso.add(arm);
    arms.push(arm);
    const elbow=[side*.096,-.236,.004];
    const wrist=[side*.155,-.442,.060];
    ell(arm,coat,side*.018,-.037,0,.103,.115,.097);
    segment(arm,coat,[0,-.025,0],elbow,.128,.086,.76);
    segment(arm,ivory,elbow,[side*.119,-.327,.025],.064,.089,.83);
    segment(arm,leather,[side*.115,-.298,.020],wrist,.047,.069,.79);
    tube(arm,gold,[[side*.107,-.305,.071],[side*.134,-.38,.079],[side*.150,-.430,.101]],.005);
    ell(arm,skin,side*.161,-.469,.063,.043,.065,.032);
    for(let i=0;i<4;i++) {
      const x=side*(.136+i*.014);
      const end=side<0?-.511:-.542+Math.abs(i-1)*.006;
      tube(arm,skin,[[x,-.476,.082],[x,-.507,.084],[x+side*.003,end,.079]],.008);
    }
    ell(arm,skin,side*.133,-.472,.093,.014,.028,.014).rotation.z=side*.39;
    if(side<0) {
      const sword=new T.Group();
      sword.position.set(-.161,-.477,.105);
      sword.rotation.z=-.11;
      arm.add(sword);
      segment(sword,gemstone,[0,-.092,0],[0,.075,0],.017,.017);
      ell(sword,gold,0,.079,0,.023,.014,.023);
      ell(sword,gold,0,-.092,0,.068,.017,.022);
      ell(sword,gemstone,0,-.096,.023,.020,.017,.008);
      for(const sign of [-1,1]) tube(sword,gold,[[0,-.102,.006],[sign*.045,-.100,.004],[sign*.060,-.077,0]],.009);
      const outline=new T.Shape();
      outline.moveTo(-.034,-.105);
      outline.lineTo(.034,-.105);
      outline.lineTo(.024,-.847);
      outline.lineTo(0,-.938);
      outline.lineTo(-.024,-.847);
      outline.closePath();
      mesh(sword,new T.ExtrudeGeometry(outline,{depth:.008,bevelThickness:.004,bevelSize:.003,bevelSegments:1,steps:1}),steel).position.z=-.004;
      tube(sword,ivory,[[0,-.127,.006],[0,-.45,.006],[0,-.842,.006]],.002);
    }
  }

  return {root,torso,head,ponytail,skirts,arms};
}
