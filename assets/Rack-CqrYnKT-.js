import{Ct as e,G as t,I as n,N as r,W as i,dt as a,xt as o}from"./index-a7ughm_a.js";import{A as s,B as c,E as l,F as u,H as d,I as f,K as p,L as m,M as h,O as g,P as _,Q as v,R as y,S as b,T as x,U as S,V as C,W as w,Y as T,_ as E,a as D,d as O,dt as k,et as ee,f as te,ft as A,g as j,h as M,ht as N,i as P,it as ne,j as F,mt as I,n as re,nt as ie,pt as L,q as R,r as z,s as ae,st as oe,t as se,tt as B,ut as V,v as ce,w as le,z as ue}from"./three.module-sH0_DAqi.js";var H=e(),U=new I;function W(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;U.copy(t),U[r]=0,U.normalize();let l=.5*o/(o+s),u=1-U.angleTo(e)/c;return Math.sign(U[n])===1?u*l:s/(o+s)+l+l*(1-u)}var de=class e extends z{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new I,c=new I,l=new I(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new I,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=W(m,c,`z`,`y`,i,n),f[a+1]=1-W(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-W(m,c,`z`,`y`,i,n),f[a+1]=1-W(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-W(m,c,`x`,`z`,i,e),f[a+1]=W(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-W(m,c,`x`,`z`,i,e),f[a+1]=1-W(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-W(m,c,`x`,`y`,i,e),f[a+1]=1-W(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=W(m,c,`x`,`y`,i,e),f[a+1]=1-W(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}},G={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},K=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},q=new C(-1,1,1,-1,0,1),fe=new class extends D{constructor(){super(),this.setAttribute(`position`,new b([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new b([0,2,0,0,2,0],2))}},J=class{constructor(e){this._mesh=new h(fe,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,q)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},pe=class extends K{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof B?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=V.clone(e.uniforms),this.material=new B({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new J(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Y=class extends K{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},me=class extends K{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},he=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new L);this._width=n.width,this._height=n.height,t=new N(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:x}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new pe(G),this.copyPass.material.blending=0,this.timer=new oe}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}Y!==void 0&&(r instanceof Y?n=!0:r instanceof me&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new L);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},ge=class extends K{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new O}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},_e={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new L},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new F},cameraProjectionMatrixInverse:{value:new F},cameraWorldMatrix:{value:new F},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new I(-1,-1,-1)},sceneBoxMax:{value:new I(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				#if PERSPECTIVE_CAMERA == 1
					vec3 viewDir = normalize(-viewPos.xyz);
				#else
					vec3 viewDir = vec3(0., 0., 1.);
				#endif
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},ve={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},ye={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function be(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=xe(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new I(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new M(i,t,t);return a.wrapS=T,a.wrapT=T,a.needsUpdate=!0,a}function xe(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var X={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:Se(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new L},cameraProjectionMatrixInverse:{value:new F},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Se(e,t,n){let r=Ce(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function Ce(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new I(Math.cos(a),Math.sin(a),o))}return r}var we=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,ee=v-w+2*d,te=g-1+3*d,A=_-1+3*d,j=v-1+3*d,M=c&255,N=l&255,P=u&255,ne=this.perm[M+this.perm[N+this.perm[P]]]%12,F=this.perm[M+y+this.perm[N+b+this.perm[P+x]]]%12,I=this.perm[M+S+this.perm[N+C+this.perm[P+w]]]%12,re=this.perm[M+1+this.perm[N+1+this.perm[P+1]]]%12,ie=.6-g*g-_*_-v*v;ie<0?r=0:(ie*=ie,r=ie*ie*this._dot3(this.grad3[ne],g,_,v));let L=.6-T*T-E*E-D*D;L<0?i=0:(L*=L,i=L*L*this._dot3(this.grad3[F],T,E,D));let R=.6-O*O-k*k-ee*ee;R<0?a=0:(R*=R,a=R*R*this._dot3(this.grad3[I],O,k,ee));let z=.6-te*te-A*A-j*j;return z<0?o=0:(z*=z,o=z*z*this._dot3(this.grad3[re],te,A,j)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,ee=T>E?8:0,te=w>D?4:0,A=T>D?2:0,j=+(E>D),M=O+k+ee+te+A+j,N=+(a[M][0]>=3),P=+(a[M][1]>=3),ne=+(a[M][2]>=3),F=+(a[M][3]>=3),I=+(a[M][0]>=2),re=+(a[M][1]>=2),ie=+(a[M][2]>=2),L=+(a[M][3]>=2),R=+(a[M][0]>=1),z=+(a[M][1]>=1),ae=+(a[M][2]>=1),oe=+(a[M][3]>=1),se=w-N+c,B=T-P+c,V=E-ne+c,ce=D-F+c,le=w-I+2*c,ue=T-re+2*c,H=E-ie+2*c,U=D-L+2*c,W=w-R+3*c,de=T-z+3*c,G=E-ae+3*c,K=D-oe+3*c,q=w-1+4*c,fe=T-1+4*c,J=E-1+4*c,pe=D-1+4*c,Y=h&255,me=g&255,he=_&255,ge=v&255,_e=o[Y+o[me+o[he+o[ge]]]]%32,ve=o[Y+N+o[me+P+o[he+ne+o[ge+F]]]]%32,ye=o[Y+I+o[me+re+o[he+ie+o[ge+L]]]]%32,be=o[Y+R+o[me+z+o[he+ae+o[ge+oe]]]]%32,xe=o[Y+1+o[me+1+o[he+1+o[ge+1]]]]%32,X=.6-w*w-T*T-E*E-D*D;X<0?l=0:(X*=X,l=X*X*this._dot4(i[_e],w,T,E,D));let Se=.6-se*se-B*B-V*V-ce*ce;Se<0?u=0:(Se*=Se,u=Se*Se*this._dot4(i[ve],se,B,V,ce));let Ce=.6-le*le-ue*ue-H*H-U*U;Ce<0?d=0:(Ce*=Ce,d=Ce*Ce*this._dot4(i[ye],le,ue,H,U));let we=.6-W*W-de*de-G*G-K*K;we<0?f=0:(we*=we,f=we*we*this._dot4(i[be],W,de,G,K));let Te=.6-q*q-fe*fe-J*J-pe*pe;return Te<0?p=0:(Te*=Te,p=Te*Te*this._dot4(i[xe],q,fe,J,pe)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},Te=class e extends K{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=be(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new N(this.width,this.height,{type:x,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new B({defines:Object.assign({},_e.defines),uniforms:V.clone(_e.uniforms),vertexShader:_e.vertexShader,fragmentShader:_e.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new u,this.normalMaterial.blending=0,this.pdMaterial=new B({defines:Object.assign({},X.defines),uniforms:V.clone(X.uniforms),vertexShader:X.vertexShader,fragmentShader:X.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new B({defines:Object.assign({},ve.defines),uniforms:V.clone(ve.uniforms),vertexShader:ve.vertexShader,fragmentShader:ve.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new B({uniforms:V.clone(G.uniforms),vertexShader:G.vertexShader,fragmentShader:G.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new B({uniforms:V.clone(ye.uniforms),vertexShader:ye.vertexShader,fragmentShader:ye.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new J(null),this._originalClearColor=new O,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let e=new E;e.format=j,e.type=A,this.normalRenderTarget=new N(this.width,this.height,{minFilter:ue,magFilter:ue,type:x,depthTexture:e})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let n=+!!this.normalTexture;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Se(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new we,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new M(r,e,e,p,k);return i.wrapS=T,i.wrapT=T,i.needsUpdate=!0,i}};Te.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ee={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},De=class extends K{constructor(){super(),this.isOutputPass=!0,this.uniforms=V.clone(Ee.uniforms),this.material=new R({name:Ee.name,uniforms:this.uniforms,vertexShader:Ee.vertexShader,fragmentShader:Ee.fragmentShader}),this._fsQuad=new J(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},te.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Oe=class extends ee{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new z;e.deleteAttribute(`uv`);let t=new m({side:1}),n=new m,r=new w(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new h(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new g(e,n,6),o=new c;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new h(e,ke(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let l=new h(e,ke(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let u=new h(e,ke(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let d=new h(e,ke(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let f=new h(e,ke(20));f.position.set(3.235,11.486,-12.541),f.scale.set(2.5,2,.1),this.add(f);let p=new h(e,ke(100));p.position.set(0,20,0),p.scale.set(1,.1,1),this.add(p)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function ke(e){return new _({color:0,emissive:0xffffff,emissiveIntensity:e})}var Z=.018,Ae=.26,je=.165,Me=.3,Ne=.044,Pe=.022,Fe=.006,Ie=.19,Le=.11,Re=.0024,ze=.05,Be=.055,Ve=24;function He(e){let t=e>>>0;return()=>(t=Math.imul(t,1664525)+0x3c6ef35f>>>0,t/4294967296)}function Ue(e){let t=He(e),n=new Float32Array(1024);for(let e=0;e<n.length;e++)n[e]=t();let r=(e,t)=>n[(e*73856093^t*19349663)&1023];return(e,t)=>{let n=Math.floor(e),i=Math.floor(t),a=e-n,o=t-i,s=a*a*(3-2*a),c=o*o*(3-2*o),l=r(n,i),u=r(n+1,i),d=r(n,i+1),f=r(n+1,i+1);return l+(u-l)*s+(d-l)*c+(l-u-d+f)*s*c}}function We(e,t=!1){let n=1024,r=document.createElement(`canvas`);r.width=n,r.height=512;let i=document.createElement(`canvas`);i.width=n,i.height=512;let a=r.getContext(`2d`),o=i.getContext(`2d`),s=a.createImageData(n,512),c=o.createImageData(n,512),l=Ue(e),u=Ue(e+7),d=Ue(e+13),f=t?[26,15,8]:[34,18,8],p=t?[48,29,16]:[60,34,16],m=t?[70,45,26]:[88,54,28];for(let e=0;e<512;e++)for(let t=0;t<n;t++){let r=t/n,i=e/512,a=l(r*3,i*4)*3+u(r*10,i*6)*.6,o=i*22+a,h=(o-Math.floor(o))**2.6,g=u(r*8,i*240+a*6),_=.55+(d(r*1.5,i*3)-.5)*.5-h*.4+(g-.5)*.35;_=Math.max(0,Math.min(1,_));let v=(e*n+t)*4;for(let e=0;e<3;e++)s.data[v+e]=_<.5?f[e]+(p[e]-f[e])*_*2:p[e]+(m[e]-p[e])*(_-.5)*2;s.data[v+3]=255;let y=Math.round(128+(g-.5)*70-h*50);c.data[v]=c.data[v+1]=c.data[v+2]=y,c.data[v+3]=255}a.putImageData(s,0,0),o.putImageData(c,0,0);let h=He(e*3+1);for(let e=0;e<160;e++){let e=h()*n,r=h()*512,i=8+h()*34;a.fillStyle=`rgba(${t?`150,110,70`:`205,160,105`},${.08+h()*.12})`,a.beginPath(),a.ellipse(e,r,i,1+h()*2,(h()-.5)*.15,0,Math.PI*2),a.fill()}for(let e=0;e<4200;e++){let e=h()*n,t=h()*512,r=2+h()*9;a.strokeStyle=`rgba(25,12,4,${.12+h()*.25})`,a.lineWidth=.6+h()*.6,a.beginPath(),a.moveTo(e,t),a.lineTo(e+r,t),a.stroke(),o.strokeStyle=`rgba(0,0,0,.35)`,o.lineWidth=.8,o.beginPath(),o.moveTo(e,t),o.lineTo(e+r,t),o.stroke()}for(let e=0;e<70;e++){let e=h()*n,r=h()*512,i=10+h()*70,s=(h()-.5)*1.2;a.strokeStyle=`rgba(${t?`120,90,60`:`196,150,100`},${.1+h()*.18})`,a.lineWidth=.6+h()*.8,a.beginPath(),a.moveTo(e,r),a.lineTo(e+Math.cos(s)*i,r+Math.sin(s)*i),a.stroke(),o.strokeStyle=`rgba(0,0,0,.5)`,o.lineWidth=1,o.beginPath(),o.moveTo(e,r),o.lineTo(e+Math.cos(s)*i,r+Math.sin(s)*i),o.stroke()}for(let e=0;e<18;e++){let e=h()*n,t=h()*512;a.fillStyle=`rgba(20,10,4,.18)`,a.beginPath(),a.ellipse(e,t,2+h()*4,1.5+h()*2,h()*3,0,Math.PI*2),a.fill(),o.fillStyle=`rgba(0,0,0,.6)`,o.beginPath(),o.ellipse(e,t,2+h()*4,1.5+h()*2,h()*3,0,Math.PI*2),o.fill()}return{color:r,bump:i}}function Ge(e,t,n,r,i=1){let a=He(r);for(let r=0;r<26*i;r++){let r=a()*t,i=a()*n,o=1.5+a()*(a()>.85?12:4),s=e.createRadialGradient(r,i,0,r,i,o);s.addColorStop(0,`rgba(140,90,40,${.1+a()*.2})`),s.addColorStop(1,`rgba(140,90,40,0)`),e.fillStyle=s,e.fillRect(r-o,i-o,o*2,o*2)}let o=e.createRadialGradient(t/2,n/2,Math.min(t,n)*.35,t/2,n/2,Math.max(t,n)*.62);o.addColorStop(0,`rgba(0,0,0,0)`),o.addColorStop(1,`rgba(150,105,45,${.28*i})`),e.fillStyle=o,e.fillRect(0,0,t,n),e.fillStyle=`rgba(190,150,80,${.08*i})`,e.fillRect(0,0,t,n)}var Ke=e=>new Promise(t=>{let n=new Image;n.crossOrigin=`anonymous`,n.onload=()=>t(n),n.onerror=()=>t(null),n.src=e});async function qe(e){let t=Math.round(900*Le/Ie),n=document.createElement(`canvas`);n.width=900,n.height=t;let r=n.getContext(`2d`);r.fillStyle=e.color,r.fillRect(0,0,900,t);let i=He(e.to.length*31+e.date.length);for(let e=0;e<2200;e++)r.fillStyle=`rgba(${i()>.5?`255,255,255`:`60,40,20`},${i()*.05})`,r.fillRect(i()*900,i()*t,2,2);let a=r.createRadialGradient(450,t/2,t*.4,450,t/2,558);if(a.addColorStop(0,`rgba(0,0,0,0)`),a.addColorStop(1,`rgba(70,45,20,.18)`),r.fillStyle=a,r.fillRect(0,0,900,t),Ge(r,900,t,e.to.length*7+e.date.charCodeAt(0),.8),e.sealed){let e=t*.54;r.fillStyle=`rgba(120,95,60,.07)`,r.beginPath(),r.moveTo(0,0),r.lineTo(450,e),r.lineTo(900,0),r.closePath(),r.fill(),r.strokeStyle=`rgba(110,85,50,.35)`,r.lineWidth=2.5,r.beginPath(),r.moveTo(0,0),r.lineTo(450,e),r.lineTo(900,0),r.stroke(),r.strokeStyle=`rgba(110,85,50,.2)`,r.beginPath(),r.moveTo(0,t),r.lineTo(380,271.34000000000003),r.moveTo(900,t),r.lineTo(520,271.34000000000003),r.stroke();let i=r.createRadialGradient(440,269.34000000000003,4,450,e,46);i.addColorStop(0,`#b23a32`),i.addColorStop(.7,`#7c1a17`),i.addColorStop(1,`#4e0d0c`),r.save(),r.shadowColor=`rgba(0,0,0,.35)`,r.shadowBlur=6,r.shadowOffsetY=2,r.fillStyle=i,r.beginPath();for(let t=0;t<=24;t++){let n=t/24*Math.PI*2,i=44+Math.sin(t*2.7)*3;r.lineTo(450+Math.cos(n)*i,e+Math.sin(n)*i)}return r.fill(),r.restore(),r.strokeStyle=`rgba(255,200,180,.25)`,r.lineWidth=2,r.beginPath(),r.arc(450,e,28,0,Math.PI*2),r.stroke(),n}let o=await Ke(e.stamp),s=o?108*o.height/o.width:128;o&&(r.save(),r.shadowColor=`rgba(0,0,0,.25)`,r.shadowBlur=3,r.shadowOffsetY=1,r.drawImage(o,752,34,108,s),r.restore()),r.save(),r.strokeStyle=`rgba(28,24,30,.62)`,r.fillStyle=`rgba(28,24,30,.62)`,r.lineWidth=3;let c=34+s*.62;r.beginPath(),r.arc(746,c,56,0,Math.PI*2),r.stroke(),r.beginPath(),r.arc(746,c,39,0,Math.PI*2),r.lineWidth=1.6,r.stroke(),r.font=`600 15px "IBM Plex Mono", monospace`,r.textAlign=`center`,r.textBaseline=`middle`;let l=e.postmark.toUpperCase().slice(0,14);for(let e=0;e<l.length;e++){let t=-Math.PI/2+(e-(l.length-1)/2)*.2;r.save(),r.translate(746+Math.cos(t)*47,c+Math.sin(t)*47),r.rotate(t+Math.PI/2),r.fillText(l[e],0,0),r.restore()}r.font=`600 16px "IBM Plex Mono", monospace`,r.fillText(e.date,746,c),r.lineWidth=3;for(let e=0;e<4;e++){r.beginPath();for(let t=0;t<=150;t+=6)r.lineTo(806+t,c-24+e*16+Math.sin(t/13)*5);r.stroke()}return r.restore(),await document.fonts?.load(`64px ${e.font}`).catch(()=>{}),r.fillStyle=e.ink,r.textAlign=`left`,r.textBaseline=`alphabetic`,[e.to,e.toPlace,e.toCountry].filter(Boolean).forEach((n,i)=>{r.font=`${i===0?84:60}px ${e.font}`,r.fillText(n,120+i*36,t*.6+i*74,700)}),n}function Je(e){let t=document.createElement(`canvas`);t.width=512,t.height=128;let n=t.getContext(`2d`);n.fillStyle=`#e8dcbd`,n.fillRect(0,0,512,128);let r=He(e?.length??3);for(let e=0;e<600;e++)n.fillStyle=`rgba(90,60,30,${r()*.05})`,n.fillRect(r()*512,r()*128,2,2);Ge(n,512,128,(e?.length??3)*13,1.2);let i=n.createLinearGradient(0,0,0,128);return i.addColorStop(0,`rgba(0,0,0,.12)`),i.addColorStop(.2,`rgba(0,0,0,0)`),i.addColorStop(1,`rgba(80,50,20,.12)`),n.fillStyle=i,n.fillRect(0,0,512,128),e&&(n.fillStyle=`#16202e`,n.strokeStyle=`#16202e`,n.lineWidth=1.6,n.textAlign=`center`,n.textBaseline=`middle`,n.font=`96px "La Belle Aurore", "Homemade Apple", cursive`,n.fillText(e,256,76.8,472),n.strokeText(e,256,76.8,472)),t}function Q(e,t,n,r,i,a=0){let o=a?new de(e,t,n,2,a):new z(e,t,n),s=o.attributes.position,c=o.attributes.normal,l=o.attributes.uv,u=He(i),d=u()*3,f=u()*3,p=.62;for(let e=0;e<s.count;e++){let t=s.getX(e),n=s.getY(e),i=s.getZ(e),a=Math.abs(c.getX(e)),o=Math.abs(c.getY(e)),u,m;r?(u=n,m=a>.5?i:t):a>.5?(u=i,m=n):(u=t,m=o>.5?i:n),l.setXY(e,u/p+d,m/(p*.5)+f)}l.needsUpdate=!0;let m=new Float32Array(s.count*3);for(let r=0;r<s.count;r++)m.set([e/2,t/2,n/2],r*3);return o.setAttribute(`aHalf`,new P(m,3)),o}var Ye=`
float wHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(wHash(i), wHash(i + vec3(1,0,0)), f.x), mix(wHash(i + vec3(0,1,0)), wHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(wHash(i + vec3(0,0,1)), wHash(i + vec3(1,0,1)), f.x), mix(wHash(i + vec3(0,1,1)), wHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`;function Xe(e,t,n){e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec3 aHalf;
varying vec3 vLoc; varying vec3 vHalf; varying vec3 vWPos; varying vec3 vWNrm;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vLoc = position; vHalf = aHalf; vWPos = (modelMatrix * vec4(position, 1.0)).xyz; vWNrm = normalize(mat3(modelMatrix) * normal);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vLoc; varying vec3 vHalf; varying vec3 vWPos; varying vec3 vWNrm;`+Ye+`
float wWear;`).replace(`#include <map_fragment>`,`#include <map_fragment>
        vec3 dd = max(vHalf - abs(vLoc), 0.0);
        float edgeD = dd.x + dd.y + dd.z - min(dd.x, min(dd.y, dd.z)) - max(dd.x, max(dd.y, dd.z));
        float patchy = wNoise(vWPos * 38.0) * 0.65 + wNoise(vWPos * 160.0) * 0.35;
        wWear = (1.0 - smoothstep(0.0, 0.002 + 0.008 * patchy, edgeD)) * smoothstep(0.38, 0.66, patchy) * ${t.toFixed(2)};
        vec3 bare = mix(vec3(0.46, 0.29, 0.13), diffuseColor.rgb * 2.2, 0.35);
        diffuseColor.rgb = mix(diffuseColor.rgb, bare, wWear * 0.8);
        // grime darkens the boards just inside the worn bands
        diffuseColor.rgb *= 1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.02, edgeD)) * (1.0 - wWear) * ${t.toFixed(2)};
        float up = smoothstep(0.75, 0.98, vWNrm.y);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.39, 0.34), up * (0.35 + 0.65 * wNoise(vWPos * 90.0)) * ${n.toFixed(2)});`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.85, wWear);`)}}async function Ze(e,t,n,r){let i=Math.max(1,Math.ceil(n.length/t)),a=t*Ae+(t+1)*Z,o=i*.183+Z,c=o+ze+Be,u=new re({canvas:e,antialias:!0,alpha:!0,powerPreference:`default`});u.setClearColor(0,0),u.setPixelRatio(r),u.outputColorSpace=v,u.toneMapping=4,u.toneMappingExposure=1,u.shadowMap.enabled=!0,u.shadowMap.type=3;let p=new ee,g=[],_=e=>(g.push(e),e),b=(e,t=!0)=>{let n=_(new ae(e));return n.wrapS=n.wrapT=y,n.anisotropy=8,t&&(n.colorSpace=v),n},x=We(17),C=We(29,!0),w=_(new f({map:b(x.color),bumpMap:b(x.bump,!1),bumpScale:.6,roughness:.5,clearcoat:.45,clearcoatRoughness:.38})),T=_(new m({map:b(C.color),bumpMap:b(C.bump,!1),bumpScale:.4,roughness:.82,envMapIntensity:.5})),E=_(new m({color:0xa8854a,metalness:.9,roughness:.5}));Xe(w,.7,.2),Xe(T,.25,.28);let D=_(new m({color:0xe9dfc8,roughness:.9})),k=(e,t,n,r,i,a=!0)=>{_(e);let o=new h(e,t);return o.position.set(n,r,i),o.castShadow=a,o.receiveShadow=!0,p.add(o),o},te=k(new S(12,12),_(new ie({color:3810320,opacity:.26})),0,0,-.162,!1);te.receiveShadow=!0;let A=c/2-ze,j=A-o,M=-a/2;k(Q(a,o,.006,!0,1),_(new m({color:1182212,roughness:1})),0,(A+j)/2,-.159,!1);let N=.092,P=Math.ceil(a/N);for(let e=0;e<P;e++){let t=Math.min(N,a-e*N)-.0015;k(Q(t,o,.008,!0,300+e,.0012),T,M+e*N+t/2,(A+j)/2,-.152,!1)}for(let e=0;e<=t;e++){let n=M+Z/2+e*.278;k(Q(Z,o,Me,!0,10+e,e===0||e===t?0:.003),e===0||e===t?w:T,n,(A+j)/2,0),k(Q(.019999999999999997,o,.006,!0,30+e,.002),w,n,(A+j)/2,Me/2-.002)}for(let e=0;e<=i;e++){let t=A-Z/2-e*.183;k(Q(a,Z,Me,!1,50+e),T,0,t,0),e>0&&k(Q(a+.004,Ne,Pe,!1,70+e,.005),w,0,t+Z/2+Fe-Ne/2,.157)}k(Q(a+.07,.03,.36,!1,90,.008),w,0,A+ze-.015,.01),k(Q(a+.03,.020000000000000004,.325,!1,91,.006),w,0,A+.010000000000000002,.004),k(Q(a+.03,Be,.325,!1,92,.006),w,0,j-Be/2,.004),document.fonts&&(await document.fonts.ready,await document.fonts.load(`96px "La Belle Aurore"`,n.map(e=>e.name??``).join(``)).catch(()=>{}));let F=[];n.forEach((e,n)=>{let r=n%t,i=Math.floor(n/t),a=M+Z+r*.278+Ae/2,o=A-Z-i*.183-je,s=o+Fe-Ne/2;k(Q(.128,.03,.003,!1,200+n,.0012),E,a,s,.16949999999999998,!1);for(let e of[-.058,.058]){let t=k(new ne(.0028,12,6,0,Math.PI*2,0,Math.PI/2),E,a+e,s,.17099999999999999,!1);t.rotation.x=Math.PI/2}let c=new h(_(new S(.118,.024)),_(new m({map:b(Je(e.name)),roughness:.85})));c.position.set(a,s,.1712),c.receiveShadow=!0,p.add(c);let l=He(n*97+5);e.letters.slice(0,4).forEach((t,n)=>{F.push(qe(t).then(r=>{let i=_(new m({map:b(r),roughness:.82})),s=_(new m({color:new O(t.color),roughness:.85})),c=[D,D,D,D,i,s],u=_(new z(Ie,Le,Re,18,8,1)),d=.0035+l()*.003,f=(l()-.5)*.006,g=u.attributes.position;for(let e=0;e<g.count;e++){let t=g.getX(e)/Ie+.5,n=g.getY(e)/Le+.5;g.setZ(e,g.getZ(e)-d*Math.sin(Math.PI*t)+f*(t*n)**3)}u.computeVertexNormals();let v=new h(u,c);v.castShadow=!0,v.receiveShadow=!0;let y=new le;v.position.y=Le/2,y.add(v);let x=Math.min(4,e.letters.length)-1-n;y.position.set(a+(l()-.5)*.034,o+5e-4,-.15+.034+x*.013),y.rotation.set(-.2-l()*.06,(l()-.5)*.1,(l()-.5)*.06),p.add(y)}))})}),await Promise.all(F);let L=new se(u),R=new Oe,oe=_(L.fromScene(R,.04).texture);R.dispose(),L.dispose(),p.environment=oe,p.environmentIntensity=.22,p.add(new l(0xfff1dc,4863008,.45));let B=new ce(0xffe7c4,2.6);B.position.set(-.8,1.2,2.4),B.target.position.set(0,0,0),p.add(B,B.target),B.castShadow=!0,B.shadow.mapSize.set(1024,1024);let V=B.shadow.camera;V.left=-a*.7,V.right=a*.7,V.top=c*.8,V.bottom=-c*.8,V.near=.5,V.far=5,B.shadow.bias=-4e-4,B.shadow.normalBias=.002,B.shadow.radius=18,B.shadow.blurSamples=24;let ue=new ce(0xdde4ff,.3);ue.position.set(1.5,.3,1.2),p.add(ue);let H=new ce(0xfff0dc,.35);H.position.set(0,.25,2),p.add(H);let U=.055,W=.07,de=(a+2*U+.07)/(c+2*U+W),G=new d(Ve,de,.05,20),K=(c/2+U+W/2)/Math.tan(s.degToRad(Ve/2))+Me/2;G.position.set(0,c*.12-W/2,K),G.lookAt(0,-.035,0);let q=new he(u);q.addPass(new ge(p,G));let fe=new Te(p,G,2,2);fe.updateGtaoMaterial({radius:.09,distanceExponent:1.4,thickness:1,scale:1.1}),fe.blendIntensity=1,q.addPass(fe),q.addPass(new De),q.addPass(new pe({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`uniform sampler2D tDiffuse; varying vec2 vUv;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main() {
        vec4 c = texture2D(tDiffuse, vUv);
        float l = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        vec3 sep = l * vec3(1.08, 0.95, 0.76);
        vec3 g = mix(c.rgb, sep, 0.3);
        g = g * 0.9 + c.a * vec3(0.05, 0.04, 0.025);
        g += (h(gl_FragCoord.xy) - 0.5) * 0.035 * c.a;
        gl_FragColor = vec4(clamp(g, 0.0, c.a), c.a);
      }`}));let J=0,Y=0;return{resize(e){return J=Math.max(2,Math.round(e)),Y=Math.round(J/de),u.setSize(J,Y,!1),q.setPixelRatio(r),q.setSize(J,Y),G.aspect=J/Y,G.updateProjectionMatrix(),Y},render(){q.render()},cellRects(){let e=new I,r=(t,n)=>(e.set(t,n,.172).project(G),[(e.x+1)/2*J,(1-e.y)/2*Y]);return n.map((e,n)=>{let i=n%t,a=Math.floor(n/t),o=M+Z+i*.278,s=A-Z-a*.183,c=s-je,[l,u]=r(o,s),[d,f]=r(o+Ae,c-Ne+Fe);return{x:l,y:u,w:d-l,h:f-u}})},dispose(){g.forEach(e=>e.dispose()),fe.dispose(),q.dispose(),u.dispose();try{u.forceContextLoss()}catch{}}}}var $=a(),Qe=new Intl.DateTimeFormat(`en-GB`,{day:`2-digit`,month:`short`,year:`2-digit`}),$e=`#f4efe3`;function et(){try{let e=document.createElement(`canvas`).getContext(`webgl2`)||document.createElement(`canvas`).getContext(`webgl`);return e?.getExtension(`WEBGL_lose_context`)?.loseContext(),!!e}catch{return!1}}function tt({me:e,slots:a}){let s=o(),c=(0,H.useRef)(null),l=(0,H.useRef)(null),[u,d]=(0,H.useState)(0),[f,p]=(0,H.useState)(null),[m,h]=(0,H.useState)(0),[g,_]=(0,H.useState)(()=>!et()),v=u&&u<560?2:4,y=(0,H.useMemo)(()=>{let o=a.map(a=>({name:a.user.name.split(` `)[0],letters:a.letters.slice(0,4).map(o=>{let s=!o.openedAt;return{color:s?$e:o.design.envelope.color||$e,stamp:r(o.design.envelope.stampId).src,font:n(o.design.fontId).family,ink:o.design.inkColor,to:e.name,toPlace:(i(o.journey)??e.place).name,toCountry:(i(o.journey)??e.place).country,postmark:(t(o.journey)??a.user.place).name,date:Qe.format(o.sentAt).toUpperCase(),sealed:s}})}));for(;o.length<Math.max(v*2,Math.ceil(o.length/v)*v);)o.push({letters:[]});return o},[a,e,v]),b=(0,H.useMemo)(()=>JSON.stringify(y),[y]);(0,H.useEffect)(()=>{let e=c.current;if(!e)return;let t=new ResizeObserver(()=>d(Math.round(e.clientWidth)));return t.observe(e),d(Math.round(e.clientWidth)),()=>t.disconnect()},[g]);let x=(0,H.useRef)(null),S=u>0;(0,H.useEffect)(()=>{let e=l.current;if(!e||!S||g)return;let t=document.createElement(`canvas`);t.className=`rk-canvas`,t.setAttribute(`aria-hidden`,`true`),e.appendChild(t);let n=!0,r=null;p(null);let i=e=>{e.preventDefault(),_(!0)};return t.addEventListener(`webglcontextlost`,i),Ze(t,v,y,Math.min(2,window.devicePixelRatio||1)).then(e=>{n?(r=x.current=e,h(e.resize(c.current?.clientWidth||600)),e.render(),t.classList.add(`is-ready`),p(e.cellRects())):e.dispose()}).catch(()=>{n&&_(!0)}),()=>{n=!1,t.removeEventListener(`webglcontextlost`,i),r?.dispose(),x.current=null,t.remove()}},[b,v,g,S]),(0,H.useEffect)(()=>{let e=x.current;e&&u&&(h(e.resize(u)),e.render(),p(e.cellRects()))},[u]);let C=(e,t)=>s(t===1?e+`1`:e+`N`,{n:String(t)}),w=e=>(0,$.jsxs)($.Fragment,{children:[e.fresh>0&&(0,$.jsx)(`span`,{className:`rk-flag`,children:C(`app.rack.new`,e.fresh)}),e.coming>0&&(0,$.jsx)(`span`,{className:`rk-coming`,children:C(`app.rack.coming`,e.coming)})]}),T=e=>[e.user.name+`, `+e.user.place.name,C(`app.rack.letters`,e.letters.length),e.fresh?C(`app.rack.new`,e.fresh):``,e.coming?C(`app.rack.coming`,e.coming):``].filter(Boolean).join(`. `);return g?(0,$.jsx)(`ul`,{className:`rk-list`,"aria-label":s(`app.rack.aria`),children:a.map(e=>(0,$.jsx)(`li`,{children:(0,$.jsxs)(`a`,{href:`#/box/`+e.user.id,"aria-label":T(e),children:[(0,$.jsx)(`b`,{children:e.user.name}),(0,$.jsxs)(`small`,{children:[e.user.place.name,` · `,C(`app.rack.letters`,e.letters.length)]}),(0,$.jsx)(`span`,{className:`rk-tags`,children:w(e)})]})},e.user.id))}):(0,$.jsxs)(`div`,{className:`rk`,ref:c,style:{height:m||void 0},role:`group`,"aria-label":s(`app.rack.aria`),children:[(0,$.jsx)(`div`,{className:`rk-holder`,ref:l}),f&&a.map((e,t)=>{let n=f[t];return n?(0,$.jsx)(`a`,{className:`rk-slot`,href:`#/box/`+e.user.id,"aria-label":T(e),style:{left:n.x,top:n.y,width:n.w,height:n.h},children:(0,$.jsx)(`span`,{className:`rk-tags`,children:w(e)})},e.user.id):null})]})}export{tt as default};