// Lista do que a casa 3D (js/casa3d.js) usa do three.js.
// O arquivo js/three.r3.min.js é gerado a partir daqui e leva só estas partes (por isso é menor).
// Para gerar de novo (por exemplo, depois de usar uma classe nova no casa3d.js), na pasta do site:
//   npm install three esbuild
//   npx esbuild ferramentas/three-entrada.js --bundle --minify --format=esm --target=es2020 --legal-comments=inline --outfile=js/three.r3.min.js
export {
  WebGLRenderer, Scene, PerspectiveCamera, Color, InstancedMesh, Mesh, LineSegments,
  BoxGeometry, PlaneGeometry, IcosahedronGeometry, BufferGeometry,
  Float32BufferAttribute, InstancedBufferAttribute,
  MeshStandardMaterial, MeshBasicMaterial, LineBasicMaterial, ShadowMaterial, ShaderMaterial,
  DirectionalLight, HemisphereLight, CanvasTexture,
  RepeatWrapping, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, AdditiveBlending, DynamicDrawUsage,
} from 'three';
