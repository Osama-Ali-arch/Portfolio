import { DevNetworkField } from "./DevNetworkField";
import { ScrollCamera } from "./ScrollCamera";
import { ScrollInvalidate } from "./ScrollInvalidate";

export const SceneRoot = () => (
  <>
    <ScrollInvalidate />
    <ambientLight intensity={0.2} />
    <pointLight position={[6, 4, 4]} intensity={0.25} color="#6ec4ff" />
    <pointLight position={[-5, -2, 3]} intensity={0.2} color="#f5c842" />
    <pointLight position={[0, -5, 2]} intensity={0.12} color="#ff8c2a" />
    <DevNetworkField />
    <ScrollCamera />
  </>
);
