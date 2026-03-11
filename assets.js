import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/addons/utils/SkeletonUtils.js';

const gltfLoader = new GLTFLoader();
const textureLoader = new THREE.TextureLoader();

const gltfPromises = new Map();
const gltfCache = new Map();

const texturePromises = new Map();
const textureCache = new Map();

export function loadGLTF(path) {
  if (!gltfPromises.has(path)) {
    gltfPromises.set(path, new Promise((resolve, reject) => {
      gltfLoader.load(
        path,
        (gltf) => {
          gltfCache.set(path, gltf);
          resolve(gltf);
        },
        undefined,
        (error) => {
          gltfPromises.delete(path);
          reject(error);
        }
      );
    }));
  }
  return gltfPromises.get(path);
}

export function preloadGLTFs(paths) {
  return Promise.all(paths.map(path => loadGLTF(path)));
}

export function loadTexture(path) {
  if (textureCache.has(path)) return Promise.resolve(textureCache.get(path));

  if (!texturePromises.has(path)) {
    texturePromises.set(path, new Promise((resolve, reject) => {
      const texture = textureLoader.load(
        path,
        () => {
          resolve(texture);
        },
        undefined,
        (error) => {
          textureCache.delete(path);
          texturePromises.delete(path);
          reject(error);
        }
      );
      textureCache.set(path, texture);
    }));
  }
  return texturePromises.get(path);
}

export function preloadTextures(paths) {
  return Promise.all(paths.map(path => loadTexture(path)));
}

export function getTexture(path) {
  return textureCache.get(path) || null;
}

export async function loadAndCloneGLTF(path) {
  const gltf = await loadGLTF(path);
  return {
    scene: cloneSkeleton(gltf.scene),
    animations: gltf.animations || []
  };
}
