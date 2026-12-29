// The film look: every frame is rendered to a high-range buffer, then bloomed, hazed, shot through with sunlight and graded like old slide film.
const FX = (() => {
  const cv = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const sc = new T.Scene(), q = new T.Mesh(tri); q.frustumCulled = false; sc.add(q); const VS1 = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const mk = (fs, un) => new T.ShaderMaterial({ vertexShader: VS1, fragmentShader: 'varying vec2 u;\n' + fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false }), rt = () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false });
  const down = mk('uniform sampler2D a;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);c+=min(texture2D(a,u+o*px).rgb,vec3(6.));}gl_FragColor=vec4(c*.25,1.);}', { a: { value: null }, px: { value: new T.Vector2() } });
  const blur = mk('uniform sampler2D a;uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316;c+=(texture2D(a,u+d*3.231).rgb+texture2D(a,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { a: { value: null }, d: { value: new T.Vector2() } });
  const rays = mk(`uniform sampler2D a,z;uniform vec2 s;uniform float asp;float r(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
    void main(){vec2 d=(s-u)*.92/18.;vec2 p=u+d*r(gl_FragCoord.xy);float w=1.,t=0.;vec3 c=vec3(0.);for(int i=0;i<18;i++){vec2 k=clamp(p,vec2(.002),vec2(.998));float sky=step(.9995,texture2D(z,k).x);vec2 e=(k-s)*vec2(asp,1.);c+=texture2D(a,k).rgb*sky*w*smoothstep(.75,.0,length(e));t+=1.;w*=.94;p+=d;}gl_FragColor=vec4(c/t,1.);}`, { a: { value: null }, z: { value: null }, s: { value: new T.Vector2() }, asp: { value: 1 } });
  const U = { a: { value: null }, z: { value: null }, b1: { value: null }, b2: { value: null }, ry: { value: null }, nf: { value: new T.Vector2() }, ip: { value: new T.Matrix4() }, iv: { value: new T.Matrix3() }, sd: { value: new T.Vector3() }, sun: { value: new T.Color() }, haze: { value: 0 }, ray: { value: 0 }, dof: { value: new T.Vector3() }, t: { value: 0 }, asp: { value: 1 }, amt: { value: 1 }, nt: { value: 0 }, cool: { value: 0 } };
  const comp = mk(`uniform sampler2D a,z,b1,b2,ry;uniform vec2 nf;uniform mat4 ip;uniform mat3 iv;uniform vec3 sd,sun,dof;uniform float haze,ray,t,asp,amt,nt,cool;
    float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec3 c=texture2D(a,u).rgb;float dz=texture2D(z,u).x;float ld=nf.x*nf.y/(nf.y-dz*(nf.y-nf.x));
      vec3 w=texture2D(b1,u).rgb,g=texture2D(b2,u).rgb;
      if(dof.x>0.){float k=dof.x*smoothstep(dof.y+dof.z*.35,dof.y+dof.z*2.4,ld);c=mix(c,w,k);}
      if(haze>0.){vec4 v=ip*vec4(u*2.-1.,1.,1.);vec3 d=normalize(iv*(v.xyz/v.w));float m=max(dot(d,sd),0.);float f=(1.-exp(-ld*.0021))*step(dz,.99995);float ph=.12+.88*pow(m,3.);c=mix(c,sun*(.55+.55*ph),f*haze*ph*.52);}
      c=mix(c,g,.10)+max(g-.62,0.)*.55+max(w-.95,0.)*.35;
      if(ray>0.)c+=texture2D(ry,u).rgb*sun*ray;
      vec3 k=max(c-.62,0.);c=min(c,.62)+.38*(1.-exp(-k/.42));
      c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));
      float l=dot(c,vec3(.3,.59,.11));vec3 s=c*c*(3.-2.*c);vec3 o=mix(c,s,.34);
      o+=mix(vec3(-.026,.006,.034),vec3(.022,.008,-.016),smoothstep(.12,.8,l))*(1.-nt*.7);
      float l2=dot(o,vec3(.3,.59,.11));o=mix(vec3(l2),o,1.09-cool*.06);
      vec2 e=(u-.5)*vec2(mix(1.,asp,.35),1.);o*=1.-smoothstep(.34,.98,length(e))*.42;
      o+=(r(u*vec2(917.,523.)+fract(t))-.5)*.034*(1.-l*.6);
      gl_FragColor=vec4(mix(c,o,amt),1.);}`, U);
  let rtS = null, h1 = [rt(), rt()], h2 = [rt(), rt()], hr = rt(), W0 = 0, H0 = 0, S0 = -1; const pass = (m, to) => { q.material = m; R.setRenderTarget(to); R.render(sc, cv); }, v = new T.Vector3(), m3 = new T.Matrix3(), sz = new T.Vector2();
  function fit(w, h, s) { if (w === W0 && h === H0 && s === S0) return; W0 = w; H0 = h; S0 = s; rtS?.dispose(); rtS?.depthTexture?.dispose(); rtS = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: s }); rtS.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); for (const x of h1) x.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); for (const x of h2) x.setSize(Math.max(1, w >> 4), Math.max(1, h >> 4)); hr.setSize(Math.max(1, w >> 2), Math.max(1, h >> 2)); }
  return {
    on: 1, dof: [0, 10, 8], samples: 4,
    render(s, c, o = {}) { // o: { to, w, h, kind }
      if (!FX.on && !o.to) { R.setRenderTarget(null); R.render(s, c); return; } R.getDrawingBufferSize(sz); const w = o.w || sz.x, h = o.h || sz.y; fit(w, h, FX.samples); R.setRenderTarget(rtS); R.render(s, c); const au = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
      down.uniforms.a.value = rtS.texture; down.uniforms.px.value.set(1 / w, 1 / h); pass(down, h1[0]); for (let i = 0; i < 2; i++) { blur.uniforms.a.value = h1[i].texture; blur.uniforms.d.value.set(i ? 0 : 4 / w, i ? 4 / h : 0); pass(blur, h1[1 - i]); }
      down.uniforms.a.value = h1[0].texture; down.uniforms.px.value.set(4 / w, 4 / h); pass(down, h2[0]); for (let k = 0; k < 2; k++) for (let i = 0; i < 2; i++) { blur.uniforms.a.value = h2[i].texture; blur.uniforms.d.value.set(i ? 0 : 16 / w * (1 + k), i ? 16 / h * (1 + k) : 0); pass(blur, h2[1 - i]); }
      const out = o.kind || 'road', road = out === 'road', wd = typeof W !== 'undefined' && W; let ray = 0; U.sd.value.copy(wd ? wd.u.dir.value : v.set(0, 1, 0)); if (wd && out !== 'dive' && out !== 'in') { v.copy(U.sd.value).multiplyScalar(500).add(c.position).project(c); const vis = v.z < 1 ? 1 - ss(.7, 1.7, Math.hypot(v.x, v.y)) : 0; ray = vis * (1 - (wd.dark || 0)) * (1 - (wd.wet || 0)) * .46; if (ray > .01) { rays.uniforms.a.value = h1[0].texture; rays.uniforms.z.value = rtS.depthTexture; rays.uniforms.s.value.set(v.x * .5 + .5, v.y * .5 + .5); rays.uniforms.asp.value = w / h; pass(rays, hr); } }
      U.a.value = rtS.texture; U.z.value = rtS.depthTexture; U.b1.value = h1[0].texture; U.b2.value = h2[0].texture; U.ry.value = hr.texture; U.nf.value.set(c.near, c.far); U.ip.value.copy(c.projectionMatrixInverse); U.iv.value.setFromMatrix4(c.matrixWorld); if (wd) U.sun.value.copy(wd.u.sun.value); U.haze.value = road && wd ? (1 - (wd.dark || 0) * .9) * (1 - (wd.wet || 0) * .7) : 0; U.ray.value = ray > .01 ? ray : 0; U.dof.value.set(...FX.dof); U.t.value = (G.t || 0) % 10; U.asp.value = w / h; U.nt.value = wd ? wd.dark || 0 : 0; U.cool.value = out === 'dive' ? 1 : 0; pass(comp, o.to || null); R.setRenderTarget(null); R.shadowMap.autoUpdate = au;
    }, mats: { comp, rays, blur, down }
  };
})();
