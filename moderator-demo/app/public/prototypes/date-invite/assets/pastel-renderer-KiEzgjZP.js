const S=`
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = (a_position + 1.0) * 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`,P=`
precision highp float;
uniform sampler2D u_image;
uniform vec2 u_cover;
uniform float u_time;
uniform float u_motion;
varying vec2 v_uv;
void main() {
  vec2 uv = vec2(v_uv.x, 1.0 - v_uv.y);
  vec2 sourceUV = (uv - 0.5) * u_cover + 0.5;
  vec3 source = texture2D(u_image, sourceUV).rgb;
  if (u_motion < 0.5) {
    gl_FragColor = vec4(source, 1.0);
    return;
  }

  float phase = u_time * 0.39269908; // 16-second seamless cycle

  // Advect the whole composition: broad translation, a gentle rotation and
  // two curved waves. Blue, green and yellow all follow this same flow field.
  vec2 flow = uv - 0.5;
  float angle = 0.24 * sin(phase);
  flow = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * flow;
  flow += vec2(0.18 * sin(phase), 0.15 * sin(phase + 1.2));
  flow += vec2(
    0.12 * sin(uv.y * 6.283185 - phase),
    0.10 * sin(uv.x * 6.283185 + phase)
  );
  flow += 0.5;
  vec2 flowingUV = (flow - 0.5) * u_cover + 0.5;
  // Mirrored sampling avoids stretched color at the moving image edges.
  flowingUV = 1.0 - abs(mod(flowingUV, 2.0) - 1.0);
  // The image includes a thin frame highlight. Keep it out of the flowing
  // colors; the fixed outer highlight is already rendered by the CSS veil.
  flowingUV = mix(vec2(0.035), vec2(0.965), flowingUV);

  vec2 stepUV = vec2(0.0025) * u_cover;
  vec3 flowingColor = (
    texture2D(u_image, flowingUV + vec2(stepUV.x, 0.0)).rgb +
    texture2D(u_image, flowingUV - vec2(stepUV.x, 0.0)).rgb +
    texture2D(u_image, flowingUV + vec2(0.0, stepUV.y)).rgb +
    texture2D(u_image, flowingUV - vec2(0.0, stepUV.y)).rgb
  ) * 0.25;

  // The warm ribbon bends and travels with the surrounding color mass.
  float center = 0.5 + 0.28 * sin(phase)
    + 0.12 * sin(flow.y * 6.283185 - phase);
  float distanceToWave = flow.x - center;
  float greenGlow = exp(-pow(distanceToWave / 0.24, 2.0));
  float yellowCore = exp(-pow(distanceToWave / 0.10, 2.0));
  float warm = smoothstep(0.02, 0.14, flowingColor.r - flowingColor.b);
  vec3 color = mix(flowingColor, vec3(0.84, 0.91, 0.82), warm * 0.35);
  color = mix(color, vec3(0.66, 0.86, 0.54), greenGlow * 0.58);
  color = mix(color, vec3(1.0, 0.97, 0.64), yellowCore * 0.76);

  vec3 localMean = (
    texture2D(u_image, sourceUV + vec2(stepUV.x, 0.0)).rgb +
    texture2D(u_image, sourceUV - vec2(stepUV.x, 0.0)).rgb +
    texture2D(u_image, sourceUV + vec2(0.0, stepUV.y)).rgb +
    texture2D(u_image, sourceUV - vec2(0.0, stepUV.y)).rgb
  ) * 0.25;
  color += (source - localMean) * 0.85;
  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}`;function M(i,g,D,V){const e=i.getContext("webgl",{alpha:!1,antialias:!1,depth:!1,powerPreference:"low-power"});if(!e)return;const d=[],o=e.createProgram();if(!o)return;let c=null,s=null;const w=()=>{e.deleteTexture(s),e.deleteBuffer(c),d.forEach(t=>e.deleteShader(t)),e.deleteProgram(o)};try{for(const[f,l]of[[e.VERTEX_SHADER,S],[e.FRAGMENT_SHADER,P]]){const r=e.createShader(f);if(!r)throw new Error("Shader allocation failed");d.push(r),e.shaderSource(r,l),e.compileShader(r),e.attachShader(o,r)}if(e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error("Shader link failed");if(e.useProgram(o),c=e.createBuffer(),s=e.createTexture(),!c||!s)throw new Error("WebGL allocation failed");e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),e.STATIC_DRAW);const t=e.getAttribLocation(o,"a_position");if(e.enableVertexAttribArray(t),e.vertexAttribPointer(t,2,e.FLOAT,!1,0,0),e.bindTexture(e.TEXTURE_2D,s),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,g),e.getError()!==e.NO_ERROR)throw new Error("Texture upload failed");e.uniform1i(e.getUniformLocation(o,"u_image"),0),e.uniform1f(e.getUniformLocation(o,"u_motion"),1)}catch{w();return}const y=e.getUniformLocation(o,"u_cover"),L=e.getUniformLocation(o,"u_time");let m=!1,h=!1,a=0,_=0,u=0,E=-1/0,v=!0,p=!1;const x=()=>{const t=i.getBoundingClientRect(),f=Math.min(1,1280/Math.max(1,t.width,t.height)),l=Math.max(1,Math.round(t.width*f)),r=Math.max(1,Math.round(t.height*f));(i.width!==l||i.height!==r)&&(i.width=l,i.height=r),e.viewport(0,0,l,r);const b=l/r,A=g.naturalWidth/g.naturalHeight;e.uniform2f(y,Math.min(1,b/A),Math.min(1,A/b)),v=!0},T=t=>{a=0,!(m||h||document.hidden)&&(_+=u?Math.min(t-u,100)/1e3:0,u=t,(v||t-E>=1e3/24)&&(e.uniform1f(L,_),e.drawArrays(e.TRIANGLES,0,6),p||(p=!0,D()),v=!1,E=t),a=requestAnimationFrame(T))},n=()=>{cancelAnimationFrame(a),a=0,u=0,!m&&!h&&!document.hidden&&(a=requestAnimationFrame(T))},U=t=>{t.preventDefault(),h=!0,cancelAnimationFrame(a),V()},R=new ResizeObserver(()=>{x(),n()});return R.observe(i),document.addEventListener("visibilitychange",n),window.addEventListener("pageshow",n),i.addEventListener("webglcontextlost",U),x(),n(),()=>{m=!0,cancelAnimationFrame(a),R.disconnect(),document.removeEventListener("visibilitychange",n),window.removeEventListener("pageshow",n),i.removeEventListener("webglcontextlost",U),w()}}export{M as startPastelAnimation};
