import * as T from '../vendor/three/three.module.min.js'

// One small reflection of the buildings and tram. Layer 1 excludes the ground,
// transparent shadows and pedestrians, so the mirror never samples itself.
export function wetStone(material){
  const target=new T.WebGLRenderTarget(256,160)
  const mirror=new T.PerspectiveCamera()
  mirror.layers.set(1)
  const size=new T.Vector2()
  material.onBeforeCompile=shader=>{
    shader.uniforms.streetReflection={value:target.texture}
    shader.uniforms.viewport={value:size}
    shader.fragmentShader=`
      uniform sampler2D streetReflection;
      uniform vec2 viewport;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 uv=gl_FragCoord.xy/viewport;
      vec2 grit=texture2D(map,vMapUv*0.17).rg;
      float wet=smoothstep(.025,.25,grit.x+diffuseColor.g*.85);
      float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      vec2 wave=(diffuseColor.rg-.12)*vec2(.12,.32);
      vec3 reflected=texture2D(streetReflection,vec2(uv.x,1.-uv.y)+wave).rgb;
      outgoingLight=mix(outgoingLight*.83,reflected,
        (.13+.48*wet)*pow(grazing,2.));
      #include <opaque_fragment>
    `)
  }
  return (renderer,scene,camera)=>{
    renderer.getDrawingBufferSize(size)
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    mirror.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    mirror.position.copy(camera.position)
    mirror.position.y=-camera.position.y-.14
    mirror.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
    renderer.setRenderTarget(target)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(null)
  }
}
