import * as THREE from 'three';
import { PlayerModel } from './PlayerModel';
import { PlayerControls } from './PlayerControls';

export class GameScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private player: PlayerModel;
  private controls: PlayerControls;
  private frame = 0;
  private stopped = false;
  // What the page listens to (for instance 'updatePlayersAlive'). Nothing is emitted yet for the
  // number of players: this scene has no opponents so far.
  private listeners = new Map<string, Set<(value: number) => void>>();

  constructor(container: HTMLDivElement) {
    // Scene
    this.scene = new THREE.Scene();

    // Camera
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    this.camera.position.set(0, 2, 5);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    container.appendChild(this.renderer.domElement);

    // Lighting
    this.setupLighting();

    // Ground
    this.createGround();

    // Player
    this.player = new PlayerModel();
    this.scene.add(this.player.group);

    // Controls
    this.controls = new PlayerControls();

    // Interactive Cube
    this.addInteractiveCube();

    // Handle window resize
    window.addEventListener('resize', this.handleResize);
  }

  private setupLighting(): void {
    const ambientLight = new THREE.AmbientLight(0x404040);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 5, 1);
    directionalLight.castShadow = true;
    this.scene.add(directionalLight);
  }

  private createGround(): void {
    const groundGeometry = new THREE.PlaneGeometry(50, 50);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0x1a472a,
      roughness: 0.8,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);
  }

  private addInteractiveCube(): void {
    const geometry = new THREE.BoxGeometry();
    const material = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    const cube = new THREE.Mesh(geometry, material);
    cube.position.set(2, 1, 0);
    cube.castShadow = true;

    // Add click interaction
    cube.userData = { interactive: true };
    this.scene.add(cube);

    // Add event listener for clicks
    window.addEventListener('click', (event) => {
      const mouse = new THREE.Vector2(
        (event.clientX / window.innerWidth) * 2 - 1,
        -(event.clientY / window.innerHeight) * 2 + 1
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, this.camera);
      const intersects = raycaster.intersectObjects(this.scene.children);
      intersects.forEach((intersect) => {
        if (intersect.object.userData.interactive) {
          console.log('Cube clicked!');
        }
      });
    });
  }

  private handleResize = (): void => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  public on(event: string, listener: (value: number) => void): void {
    if (!this.listeners.has(event)) this.listeners.set(event, new Set());
    this.listeners.get(event)!.add(listener);
  }

  public off(event: string, listener: (value: number) => void): void {
    this.listeners.get(event)?.delete(listener);
  }

  protected emit(event: string, value: number): void {
    this.listeners.get(event)?.forEach((listener) => listener(value));
  }

  public animate = (): void => {
    if (this.stopped) return;
    this.frame = requestAnimationFrame(this.animate);

    // Update player movement
    this.controls.update(this.player.group, this.camera);

    // Smooth camera follow
    const cameraTarget = this.player.group.position.clone();
    this.camera.position.lerp(cameraTarget.add(new THREE.Vector3(0, 2, 5)), 0.1);
    this.camera.lookAt(this.player.group.position);

    this.renderer.render(this.scene, this.camera);
  };

  public cleanup(): void {
    // Stop the loop first: it must not draw a scene that is being disposed.
    this.stopped = true;
    cancelAnimationFrame(this.frame);
    this.listeners.clear();
    this.renderer.domElement.remove();
    this.controls.cleanup();
    window.removeEventListener('resize', this.handleResize);

    // Dispose resources
    this.disposeScene();
    this.renderer.dispose();
  }

  private disposeScene(): void {
    this.scene.traverse((object) => {
      if ((object as THREE.Mesh).geometry) {
        (object as THREE.Mesh).geometry.dispose();
      }
      if ((object as THREE.Mesh).material) {
        ((object as THREE.Mesh).material as THREE.Material).dispose();
      }
    });
  }
}
