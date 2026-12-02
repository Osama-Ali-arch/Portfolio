import { DevNetworkField } from "./DevNetworkField";
import { ScrollCamera } from "./ScrollCamera";
import { ScrollInvalidate } from "./ScrollInvalidate";

export const SceneRoot = () => (
  <>
    <ScrollInvalidate />
    <ambientLight intensity={0.2} />
    <pointLight position={[6, 4, 4]} intensity={0.25} color="#6ec4ff" />
    <pointLight position={[-5, -2, 3]} intensity={0.2} color="#5eead4" />
    <pointLight position={[0, -5, 2]} intensity={0.12} color="#38bdf8" />
    <DevNetworkField />
    <ScrollCamera />
  </>
);
