# Intégration Three.js

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

export async function loadBeyblade(scene, id) {
  const catalogue = await fetch('./assets/catalogue.json').then(r => r.json());
  const top = catalogue.tops.find(item => item.id === id);
  if (!top) throw new Error(`Toupie inconnue : ${id}`);

  const gltf = await loader.loadAsync(`./assets/${top.file}`);
  gltf.scene.scale.setScalar(1);
  scene.add(gltf.scene);
  return gltf.scene;
}
```

## Échelle recommandée
- Cartes 78×78 px : caméra orthographique, cadrage serré.
- Aperçu 190×190 px : caméra orthographique, angle 25–35°.
- Arène : diamètre du modèle = environ 8–12 % du diamètre intérieur de l'arène, à ajuster à la caméra.
- Rotation : faire tourner le groupe parent autour de Z.
