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
import { Kimyo, KIMYO_DURATION } from "./v7/Kimyo";
import { Interyer, INTERYER_DURATION } from "./v8/Interyer";
import { Interyer7, INTERYER7_DURATION } from "./v9/Interyer7";
import { Interyer8, INTERYER8_DURATION } from "./v10/Interyer8";
import { Interyer9, INTERYER9_DURATION } from "./v11/Interyer9";
import { Interyer10, INTERYER10_DURATION } from "./v12/Interyer10";
import { Ofis, OFIS_DURATION } from "./v13/Ofis";
import { Obyekt, OBYEKT_DURATION } from "./v14/Obyekt";
import { UyQurish, UYQURISH_DURATION } from "./v15/UyQurish";
import { QurilishHamkor, QURILISHHAMKOR_DURATION } from "./v16/QurilishHamkor";
import { RemontXarajat, REMONTXARAJAT_DURATION } from "./v17/RemontXarajat";
import { ArzonDizayn, ARZONDIZAYN_DURATION } from "./v18/ArzonDizayn";
import { EkspertJavob, EKSPERTJAVOB_DURATION } from "./v19/EkspertJavob";
import { UyAtmosfera, UY_DURATION } from "./v20/UyAtmosfera";
import { UyMebelli, UyMebelsiz, UYVARIANT_DURATION } from "./v21/UyVariant";
import { RemontPodKlyuch, REMONTPODKLYUCH_DURATION } from "./v22/RemontPodKlyuch";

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
      <Composition id="ChoyNegaSekin" component={Choy} durationInFrames={CHOY_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Kimyo" component={Kimyo} durationInFrames={KIMYO_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="InteryerDizayn" component={Interyer} durationInFrames={INTERYER_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="InteryerDizayn7" component={Interyer7} durationInFrames={INTERYER7_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="InteryerDizayn8" component={Interyer8} durationInFrames={INTERYER8_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="InteryerDizayn9" component={Interyer9} durationInFrames={INTERYER9_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="InteryerDizayn10" component={Interyer10} durationInFrames={INTERYER10_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="OfisDizayn" component={Ofis} durationInFrames={OFIS_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="KattaObyekt" component={Obyekt} durationInFrames={OBYEKT_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="UyQurish" component={UyQurish} durationInFrames={UYQURISH_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="QurilishHamkor" component={QurilishHamkor} durationInFrames={QURILISHHAMKOR_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="RemontXarajat" component={RemontXarajat} durationInFrames={REMONTXARAJAT_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ArzonDizayn" component={ArzonDizayn} durationInFrames={ARZONDIZAYN_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="EkspertJavob" component={EkspertJavob} durationInFrames={EKSPERTJAVOB_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="UyAtmosfera" component={UyAtmosfera} durationInFrames={UY_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="UyMebelli" component={UyMebelli} durationInFrames={UYVARIANT_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="UyMebelsiz" component={UyMebelsiz} durationInFrames={UYVARIANT_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="RemontPodKlyuch" component={RemontPodKlyuch} durationInFrames={REMONTPODKLYUCH_DURATION} fps={30} width={1080} height={1920} />
    </>
  );
};
