import { MyComposition } from "./Composition";
import { JackieDadComposition } from "./JackieDad";
import { PodcastClipCompositions } from "./PodcastClip";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <MyComposition />
      <JackieDadComposition />
      <PodcastClipCompositions />
    </>
  );
};
