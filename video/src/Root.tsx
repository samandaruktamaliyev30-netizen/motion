import { Composition } from "remotion";
import { Reel } from "./reel/Reel";
import { DURATION, FPS, HEIGHT, WIDTH } from "./reel/timeline";
import { Med } from "./med/Med";
import { DURATION as MED_DURATION } from "./med/timeline";
import { Kiut, KIUT_DURATION } from "./kiut/Kiut";
import { Kiut2, KIUT2_DURATION } from "./kiut2/Kiut2";
import { Reel2, REEL2_DURATION } from "./reel2/Reel2";
import { Sertifikat3, DURATION as S3_DURATION } from "./v5/Sertifikat3";
import { Choy, CHOY_DURATION } from "./v6/Choy";
import { Biznes, BIZNES_DURATION } from "./v7/Biznes";
import { Sadoqat, SADOQAT_DURATION } from "./v8/Sadoqat";
import { Omillar, OMILLAR_DURATION } from "./v9/Omillar";
import { Ikki, IKKI_DURATION } from "./v10/Ikki";
import { Biz, BIZ_DURATION } from "./v11/Biz";
import { Egasi, EGASI_DURATION } from "./v12/Egasi";
import { Mijoz, MIJOZ_DURATION } from "./v13/Mijoz";
import { Xato, XATO_DURATION } from "./v14/Xato";
import { OtaOna, OTAONA_DURATION } from "./v15/OtaOna";
import { Biznes as Sabab, BIZNES_DURATION as SABAB_DURATION } from "./v16/Biznes";
import { Tizimsiz, TIZIMSIZ_DURATION } from "./v17/Tizimsiz";
import { Ojiz, OJIZ_DURATION } from "./v18/Ojiz";
import { Xodim, XODIM_DURATION } from "./v19/Xodim";
import { Besh, BESH_DURATION } from "./v20/Besh";
import { Maktab, MAKTAB_DURATION } from "./v21/Maktab";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MilliySertifikat"
        component={Reel}
        durationInFrames={DURATION}
        fps={FPS}
        width={WIDTH}
        height={HEIGHT}
      />
      <Composition
        id="MedUniversitet"
        component={Med}
        durationInFrames={MED_DURATION}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition id="NegaKIUT" component={Kiut} durationInFrames={KIUT_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="KIUT" component={Kiut2} durationInFrames={KIUT2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="MilliySertifikat2" component={Reel2} durationInFrames={REEL2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="SertifikatFikr" component={Sertifikat3} durationInFrames={S3_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="MijozPulManbaiEmas" component={Mijoz} durationInFrames={MIJOZ_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="TadbirkorXatolik" component={Xato} durationInFrames={XATO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="OtaOnalarYangilik" component={OtaOna} durationInFrames={OTAONA_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BiznesTezRivojlanmaslik" component={Sabab} durationInFrames={SABAB_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="TizimsizBiznes" component={Tizimsiz} durationInFrames={TIZIMSIZ_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="EngOjizTaraf" component={Ojiz} durationInFrames={OJIZ_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="XodimlarKetadi" component={Xodim} durationInFrames={XODIM_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BeshBiznes" component={Besh} durationInFrames={BESH_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BoboqulovMaktabi" component={Maktab} durationInFrames={MAKTAB_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BiznesEgasimisiz" component={Egasi} durationInFrames={EGASI_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="NegaTezRivojlanmaydi" component={Biz} durationInFrames={BIZ_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="IkkiXilOdam" component={Ikki} durationInFrames={IKKI_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="KimBilanBiznes" component={Omillar} durationInFrames={OMILLAR_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Sadoqat" component={Sadoqat} durationInFrames={SADOQAT_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BiznesRivojlanmaydi" component={Biznes} durationInFrames={BIZNES_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ChoyNegaSekin" component={Choy} durationInFrames={CHOY_DURATION} fps={30} width={1080} height={1920} />
    </>
  );
};
