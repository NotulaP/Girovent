# Intégration Three.js

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const loader = new GLTFLoader();
const catalogue = await fetch('./assets/catalogue.json').then(r => r.json());
const item = catalogue.tops.find(x => x.id === 'storm-pegasus-105rf');
const gltf = await loader.loadAsync(`./assets/${item.file}`);
scene.add(gltf.scene);
```

Les modèles sont centrés et ont un diamètre proche de 2 unités. Ajuster l'échelle selon la taille de l'arène et la caméra.
