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
import { Savollar, SAVOLLAR_DURATION } from "./v8/Savollar";
import { Sodda, DURATION as SODDA_DURATION } from "./v9/Sodda";
import { Tips } from "./v10/Tips";
import { Oddiy } from "./v11/Oddiy";
import { DURATION as ODDIY_DURATION } from "./v11/data";
import { DURATION as TIPS_DURATION } from "./v10/data";
import { Doktor, DOKTOR_DURATION } from "./v12/Doktor";
import { Sirop, SIROP_DURATION } from "./v13/Sirop";
import { Format, FORMAT_DURATION } from "./v14/Format";
import { Format2, FORMAT2_DURATION } from "./v15/Format2";
import { Guruh, GURUH_DURATION } from "./v16/Guruh";
import { Oliygoh, OLIYGOH_DURATION } from "./v17/Oliygoh";
import { RepetitorMaktab, REPETITOR_DURATION } from "./v18/RepetitorMaktab";
import { Repetitor2, REPETITOR2_DURATION } from "./v19/Repetitor2";
import { RepetitorMaktab3, REPETITOR3_DURATION } from "./v20/RepetitorMaktab3";
import { Bufer, BUFER_DURATION } from "./v21/Bufer";
import { Plastik25, PLASTIK25_DURATION } from "./v25/Plastik25";
import { Plastik24, PLASTIK24_DURATION } from "./v24/Plastik24";
import { Ilm23, ILM23_DURATION } from "./v23/Ilm23";
import { Repetitor22, REPETITOR22_DURATION } from "./v22/Repetitor22";
import { Kimyo26, KIMYO26_DURATION } from "./v26/Kimyo26";
import { Kristall27, KRISTALL27_DURATION } from "./v27/Kristall27";
import { Plastik28, PLASTIK28_DURATION } from "./v28/Plastik28";
import { Grant29, GRANT29_DURATION } from "./v29/Grant29";
import { Mr35, MR35_DURATION } from "./v35/Mr35";
import { Mr36, MR36_DURATION } from "./v36/Mr36";
import { Sovuq37, SOVUQ37_DURATION } from "./v37/Sovuq37";
import { Sovuq38, SOVUQ38_DURATION } from "./v38/Sovuq38";
import { Kanal39, KANAL39_DURATION } from "./v39/Kanal39";
import { Kanal40, KANAL40_DURATION } from "./v40/Kanal40";
import { Elektron41, ELEKTRON41_DURATION } from "./v41/Elektron41";
import { Sinf42, SINF42_DURATION } from "./v42/Sinf42";
import { Rus43, RUS43_DURATION } from "./v43/Rus43";
import { Grant34, GRANT34_DURATION } from "./v34/Grant34";
import { Byudjet33, BYUDJET33_DURATION } from "./v33/Byudjet33";
import { Idish49, IDISH49_DURATION } from "./v49/Idish49";
import { Kanal50, KANAL50_DURATION } from "./v50/Kanal50";
import { Sert51, SERT51_DURATION } from "./v51/Sert51";
import { Daraja52, DARAJA52_DURATION } from "./v52/Daraja52";
import { Doska53, DOSKA53_DURATION } from "./v53/Doska53";
import { Poligon54, POLIGON54_DURATION } from "./v54/Poligon54";
import { Doska55, DOSKA55_DURATION } from "./v55/Doska55";
import { Doska56, DOSKA56_DURATION } from "./v56/Doska56";
import { Poligon57, POLIGON57_DURATION } from "./v57/Poligon57";
import { Simob58, SIMOB58_DURATION } from "./v58/Simob58";
import { Atir59, ATIR59_DURATION } from "./v59/Atir59";
import { Doc60, DOC60_DURATION } from "./v60/Doc60";
import { Doska61, DOSKA61_DURATION } from "./v61/Doska61";
import { Doska62, DOSKA62_DURATION } from "./v62/Doska62";
import { Doska63, DOSKA63_DURATION } from "./v63/Doska63";
import { Simob58b, SIMOB58B_DURATION } from "./v58b/Simob58b";
import { Simob58c, SIMOB58C_DURATION } from "./v58c/Simob58c";
import { Manba64, MANBA64_DURATION } from "./v64/Manba64";
import { Doska65, DOSKA65_DURATION } from "./v65/Doska65";
import { Doska66, DOSKA66_DURATION } from "./v66/Doska66";
import { Doska67, DOSKA67_DURATION } from "./v67/Doska67";
import { Doska68, DOSKA68_DURATION } from "./v68/Doska68";
import { Doska69, DOSKA69_DURATION } from "./v69/Doska69";
import { Manba70, MANBA70_DURATION } from "./v70/Manba70";
import { Oddiy72, ODDIY72_DURATION } from "./v72/Oddiy72";
import { Motion73, MOTION73_DURATION } from "./v73/Motion73";
import { Kino74, KINO74_DURATION } from "./v74/Kino74";
import { Moy75, MOY75_DURATION } from "./v75/Moy75";
import { Choy76, CHOY76_DURATION } from "./v76/Choy76";
import { Modda77, MODDA77_DURATION } from "./v77/Modda77";
import { Salyut48, SALYUT48_DURATION } from "./v48/Salyut48";
import { Gaz47, GAZ47_DURATION } from "./v47/Gaz47";
import { Idish46, IDISH46_DURATION } from "./v46/Idish46";
import { Sovun45, SOVUN45_DURATION } from "./v45/Sovun45";
import { Kanal44, KANAL44_DURATION } from "./v44/Kanal44";
import { AuOnly, Ulush32, ULUSH32_DURATION } from "./v32/Ulush32";
import { Massa31, MASSA31_DURATION } from "./v31/Massa31";
import { Sigma30, SIGMA30_DURATION } from "./v30/Sigma30";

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
      <Composition id="SertifikatSavollar" component={Savollar} durationInFrames={SAVOLLAR_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="DTMYangilik" component={Sodda} durationInFrames={SODDA_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="ImtihonMaslahat" component={Tips} durationInFrames={TIPS_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BiologiyaImtihon" component={Oddiy} durationInFrames={ODDIY_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="YaxshiDoktor" component={Doktor} durationInFrames={DOKTOR_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="SiropMuddati" component={Sirop} durationInFrames={SIROP_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="SertifikatFormat" component={Format} durationInFrames={FORMAT_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="SertifikatFormat2" component={Format2} durationInFrames={FORMAT2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="KimyoGuruh" component={Guruh} durationInFrames={GURUH_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="TibbiyotOliygohlari" component={Oliygoh} durationInFrames={OLIYGOH_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="RepetitorMaktab" component={RepetitorMaktab} durationInFrames={REPETITOR_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="RepetitorMaktab2" component={Repetitor2} durationInFrames={REPETITOR2_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="RepetitorMaktab3" component={RepetitorMaktab3} durationInFrames={REPETITOR3_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="BuferPH" component={Bufer} durationInFrames={BUFER_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="RepetitorMaktab4" component={Repetitor22} durationInFrames={REPETITOR22_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="IlmBilim" component={Ilm23} durationInFrames={ILM23_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="PlastikBelgilar" component={Plastik24} durationInFrames={PLASTIK24_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="PlastikBelgilar2" component={Plastik25} durationInFrames={PLASTIK25_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="KimyoTest" component={Kimyo26} durationInFrames={KIMYO26_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="KristallQaychi" component={Kristall27} durationInFrames={KRISTALL27_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="PlastikBelgilar3" component={Plastik28} durationInFrames={PLASTIK28_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="GrantBali" component={Grant29} durationInFrames={GRANT29_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="SigmaPi" component={Sigma30} durationInFrames={SIGMA30_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Massa31" component={Massa31} durationInFrames={MASSA31_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Ulush32" component={Ulush32} durationInFrames={ULUSH32_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Byudjet33" component={Byudjet33} durationInFrames={BYUDJET33_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Grant34" component={Grant34} durationInFrames={GRANT34_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Mr35" component={Mr35} durationInFrames={MR35_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Mr36" component={Mr36} durationInFrames={MR36_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Sovuq37" component={Sovuq37} durationInFrames={SOVUQ37_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Sovuq38" component={Sovuq38} durationInFrames={SOVUQ38_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Kanal39" component={Kanal39} durationInFrames={KANAL39_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Kanal40" component={Kanal40} durationInFrames={KANAL40_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Elektron41" component={Elektron41} durationInFrames={ELEKTRON41_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Sinf42" component={Sinf42} durationInFrames={SINF42_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Rus43" component={Rus43} durationInFrames={RUS43_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="AuOnly" component={AuOnly} durationInFrames={140} fps={30} width={1080} height={1920} />
      <Composition id="Kanal44" component={Kanal44} durationInFrames={KANAL44_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Sovun45" component={Sovun45} durationInFrames={SOVUN45_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Idish46" component={Idish46} durationInFrames={IDISH46_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Gaz47" component={Gaz47} durationInFrames={GAZ47_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Salyut48" component={Salyut48} durationInFrames={SALYUT48_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Idish49" component={Idish49} durationInFrames={IDISH49_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Kanal50" component={Kanal50} durationInFrames={KANAL50_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Sert51" component={Sert51} durationInFrames={SERT51_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Daraja52" component={Daraja52} durationInFrames={DARAJA52_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska53" component={Doska53} durationInFrames={DOSKA53_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Poligon54" component={Poligon54} durationInFrames={POLIGON54_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska55" component={Doska55} durationInFrames={DOSKA55_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska56" component={Doska56} durationInFrames={DOSKA56_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Poligon57" component={Poligon57} durationInFrames={POLIGON57_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Simob58" component={Simob58} durationInFrames={SIMOB58_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Atir59" component={Atir59} durationInFrames={ATIR59_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doc60" component={Doc60} durationInFrames={DOC60_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska61" component={Doska61} durationInFrames={DOSKA61_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska62" component={Doska62} durationInFrames={DOSKA62_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska63" component={Doska63} durationInFrames={DOSKA63_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Simob58b" component={Simob58b} durationInFrames={SIMOB58B_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Simob58c" component={Simob58c} durationInFrames={SIMOB58C_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Manba64" component={Manba64} durationInFrames={MANBA64_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska65" component={Doska65} durationInFrames={DOSKA65_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska66" component={Doska66} durationInFrames={DOSKA66_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska67" component={Doska67} durationInFrames={DOSKA67_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska68" component={Doska68} durationInFrames={DOSKA68_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Doska69" component={Doska69} durationInFrames={DOSKA69_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Manba70" component={Manba70} durationInFrames={MANBA70_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Oddiy72" component={Oddiy72} durationInFrames={ODDIY72_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Motion73" component={Motion73} durationInFrames={MOTION73_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Kino74" component={Kino74} durationInFrames={KINO74_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Moy75" component={Moy75} durationInFrames={MOY75_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Choy76" component={Choy76} durationInFrames={CHOY76_DURATION} fps={30} width={1080} height={1920} />
      <Composition id="Modda77" component={Modda77} durationInFrames={MODDA77_DURATION} fps={30} width={1080} height={1920} />
    </>
  );
};
