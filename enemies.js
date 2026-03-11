import * as THREE from 'three';
import { AnimationMixer, Box3 } from 'three';
import { loadAndCloneGLTF, preloadGLTFs } from './assets.js';

const ENEMY_MODEL_PATH = './assets/models/enemy1.glb';
const AIRSHIP_MODEL_PATH = './assets/models/airship.glb';
const HEALTH_MODEL_PATH = './assets/models/health.glb';

export const healthPacks = [];

const enemySoundLoader = new THREE.AudioLoader();
let enemy1SoundBuffer = null;
let enemyGunSoundBuffer = null;

// Load  sound for enemy
enemySoundLoader.load('./assets/sounds/enemy1_sound.mp3', buffer => {
  enemy1SoundBuffer = buffer;
});

// Load enemy gun fire sound
enemySoundLoader.load('./assets/sounds/Enemygun_sound.mp3', buffer => {
  enemyGunSoundBuffer = buffer;
});

export function preloadEnemyAssets() {
  return preloadGLTFs([ENEMY_MODEL_PATH, AIRSHIP_MODEL_PATH, HEALTH_MODEL_PATH]);
}

export function spawnEnemy(scene, controls, enemies, enemyBullets, modelPath, x, z, initialHealth = 10) {
  const resolvedPath = modelPath || ENEMY_MODEL_PATH;

  loadAndCloneGLTF(resolvedPath)
    .then(({ scene: enemy, animations }) => {
      enemy.scale.set(0.1, 0.1, 0.1);
      enemy.position.set(x, 0, z);
      enemy.health = initialHealth;
      enemy.mixer = new AnimationMixer(enemy);
      if (animations.length > 0) enemy.mixer.clipAction(animations[0]).play();

      enemy.traverse(child => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      const listener = controls.getObject().children.find(child => child.type === 'AudioListener');

      if (enemy1SoundBuffer && listener) {
        const idleSound = new THREE.PositionalAudio(listener);
        idleSound.setBuffer(enemy1SoundBuffer);
        idleSound.setRefDistance(15);
        idleSound.setLoop(true);
        idleSound.setVolume(0.6);
        enemy.add(idleSound);
        idleSound.play();
        enemy.userData.idleSound = idleSound;
      }

      scene.add(enemy);
      enemies.push(enemy);

      const shootInterval = setInterval(() => {
        if (enemy.health <= 0) {
          clearInterval(shootInterval);
          return;
        }

        const eye = enemy.position.clone();
        eye.y += 5;
        const dir = controls.getObject().position.clone().sub(eye).normalize();

        const bulletGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8, 1, true);
        bulletGeometry.rotateX(Math.PI / 2);

        const bulletMaterial = new THREE.MeshStandardMaterial({
          color: 0xff2222,
          emissive: 0xff0000,
          emissiveIntensity: 5,
          metalness: 0.2,
          roughness: 0.1,
          transparent: true,
          opacity: 0.9,
          depthWrite: false
        });

        const bullet = new THREE.Mesh(bulletGeometry, bulletMaterial);
        bullet.position.copy(eye);
        bullet.lookAt(controls.getObject().position);
        bullet.userData.velocity = dir.multiplyScalar(0.4);
        bullet.userData.life = 10;

        scene.add(bullet);
        enemyBullets.push(bullet);
      }, 1000);
    })
    .catch((err) => {
      console.error('Failed to spawn enemy:', err);
    });
}


export function spawnAirship(scene, airships, airshipBombs, modelPath, x, z) {
  const resolvedPath = modelPath || AIRSHIP_MODEL_PATH;

  loadAndCloneGLTF(resolvedPath)
    .then(({ scene: ship }) => {
      ship.scale.set(2, 2, 2);
      ship.position.set(x, 10, z);
      ship.health = 15;
      scene.add(ship);
      airships.push(ship);

      const bombInterval = setInterval(() => {
        if (ship.health <= 0) {
          clearInterval(bombInterval);
          return;
        }
        const bomb = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 8, 8),
          new THREE.MeshStandardMaterial({ color: 0xff9900, emissive: 0xff6600 })
        );
        bomb.position.copy(ship.position);
        bomb.userData.velocity = new THREE.Vector3(0, -0.1, 0);
        scene.add(bomb);
        airshipBombs.push(bomb);
      }, 4000);
    })
    .catch((err) => {
      console.error('Failed to spawn airship:', err);
    });
}

export function updateEnemies(scene, delta, controls, enemies) {
  enemies.forEach(e => {
    e.mixer?.update(delta);
    if (e.health > 0) {
      const dir = controls.getObject().position.clone().sub(e.position); dir.y = 0;
      if (dir.length() > 1) e.position.add(dir.normalize().multiplyScalar(0.02));
      e.lookAt(controls.getObject().position.x, e.position.y, controls.getObject().position.z);
    }
  });
}

export function updateAirships(scene, delta, controls, airships) {
  airships.forEach(a => {
    if (a.health > 0) {
      const dir = controls.getObject().position.clone().sub(a.position); dir.y = 0;
      if (dir.length() > 2) a.position.add(dir.normalize().multiplyScalar(0.01));
      a.lookAt(controls.getObject().position.x, a.position.y, controls.getObject().position.z);
    }
  });
}

export function handleEnemyHits(scene, bullets, enemies, airships, turrets) {
  [...bullets].forEach((b, i) => {
    b.position.add(b.userData.velocity);
    enemies.forEach(e => {
      if (e.health > 0 && new Box3().setFromObject(e).containsPoint(b.position)) {
        e.health--;
        scene.remove(b);
        bullets.splice(i, 1);

        if (e.health <= 1 && !e.userData.redFlashed) {
          e.traverse(child => {
            if (child.isMesh) {
              child.material = child.material.clone();
              child.material.emissive = new THREE.Color(0xff0000);
              child.material.emissiveIntensity = 1.5;
            }
          });
          e.userData.redFlashed = true;
        }

        if (e.health <= 0 && !e.userData.deathHandled) {
          e.userData.deathHandled = true;
          if (e.userData.idleSound && e.userData.idleSound.isPlaying) {
            e.userData.idleSound.stop();
          }
          const dropPos = e.position.clone();
          setTimeout(() => {
            scene.remove(e);
            const idx = enemies.indexOf(e);
            if (idx !== -1) enemies.splice(idx, 1);
            loadAndCloneGLTF(HEALTH_MODEL_PATH)
              .then(({ scene: pack }) => {
                pack.scale.set(1.5, 1.5, 1.5);
                pack.position.copy(dropPos).add(new THREE.Vector3(0, 1, 0));
                pack.traverse(child => {
                  if (child.isMesh) {
                    child.material = child.material.clone();
                    child.material.emissiveIntensity = 0.5;
                  }
                });
                scene.add(pack);
                healthPacks.push(pack);
              })
              .catch((err) => {
                console.error('Failed to spawn health pack:', err);
              });
          }, 1000);
        }
      }
    });

    airships.forEach(a => {
      if (a.health > 0 && new Box3().setFromObject(a).containsPoint(b.position)) {
        a.health--;
        scene.remove(b);
        bullets.splice(i, 1);
        if (a.health <= 0 && !a.userData.deathHandled) {
          a.userData.deathHandled = true;
          setTimeout(() => {
            scene.remove(a);
            const idx = airships.indexOf(a);
            if (idx !== -1) airships.splice(idx, 1);
          }, 1000);
        }
      }
    });

    turrets.forEach(t => {
      if (t.health > 0 && b.position.distanceTo(t.object.position) < 1.5) {
        t.health--;
        scene.remove(b);
        bullets.splice(i, 1);
        if (t.health <= 0) scene.remove(t.object);
      }
    });
  });
}
