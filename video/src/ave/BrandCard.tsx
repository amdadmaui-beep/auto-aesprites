// AVE brand check card: a still that shows the colours and both fonts.
// Render: npx remotion still AveBrandCard "out/ave/AVE - brand card.png"
import {AbsoluteFill, Composition} from 'remotion';
import {AVE, timecode} from './brand';

const Corner = ({x, y}: {x: 'left' | 'right'; y: 'top' | 'bottom'}) => (
  <div
    style={{
      position: 'absolute', [x]: 60, [y]: 60, width: 44, height: 44,
      [`border${y === 'top' ? 'Top' : 'Bottom'}`]: `3px solid ${AVE.white}`,
      [`border${x === 'left' ? 'Left' : 'Right'}`]: `3px solid ${AVE.white}`,
    }}
  />
);

export const AveBrandCard = () => (
  <AbsoluteFill style={{background: AVE.black, color: AVE.white, fontFamily: AVE.fontSans, padding: 120}}>
    <Corner x="left" y="top" />
    <Corner x="right" y="top" />
    <Corner x="left" y="bottom" />
    <Corner x="right" y="bottom" />
    <div style={{fontFamily: AVE.fontMono, fontSize: 30, letterSpacing: 8, opacity: 0.8}}>AVE STUDIO — 01 / HOOK — 00:21 — EXPORT READY</div>
    <div style={{fontWeight: AVE.weight.black, fontSize: 190, letterSpacing: -6, lineHeight: 0.95, marginTop: 120}}>
      Every frame,
      <br />
      on <span style={{borderBottom: `14px solid ${AVE.lime}`}}>purpose.</span>
    </div>
    <div style={{fontWeight: AVE.weight.medium, fontSize: 52, marginTop: 70}}>Make every second count.</div>
    <div style={{fontWeight: AVE.weight.regular, fontSize: 36, marginTop: 18, opacity: 0.75}}>
      Short-form video editing / content production studio.
    </div>
    <div style={{position: 'absolute', left: 120, right: 120, bottom: 150, display: 'flex', alignItems: 'center', gap: 30}}>
      <div style={{background: AVE.lime, color: AVE.black, fontFamily: AVE.fontMono, fontSize: 28, padding: '8px 18px', borderRadius: 6}}>
        ▶ {timecode(21 * 30 + 14)}
      </div>
      <div style={{flex: 1, height: 3, background: AVE.white, opacity: 0.4}} />
      <div style={{fontFamily: AVE.fontMono, fontSize: 28}}>00:00:48:00</div>
    </div>
  </AbsoluteFill>
);

export const AveBrandCardComposition = () => (
  <Composition id="AveBrandCard" component={AveBrandCard} durationInFrames={30} fps={30} width={1920} height={1080} />
);
