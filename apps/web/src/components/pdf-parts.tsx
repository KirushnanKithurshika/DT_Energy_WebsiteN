import type { ReactNode } from "react";
import {
  Defs,
  Font,
  Image as PdfImage,
  LinearGradient,
  Path,
  Stop,
  StyleSheet,
  Svg,
  Text,
  View,
  type TextProps,
} from "@react-pdf/renderer";
import inter from "@fontsource/inter/files/inter-latin-400-normal.woff";
import interBold from "@fontsource/inter/files/inter-latin-700-normal.woff";
import sinhala from "@fontsource/noto-sans-sinhala/files/noto-sans-sinhala-sinhala-400-normal.woff";
import sinhalaBold from "@fontsource/noto-sans-sinhala/files/noto-sans-sinhala-sinhala-700-normal.woff";
import tamil from "@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-400-normal.woff";
import tamilBold from "@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-700-normal.woff";
import { encode } from "uqr";
import { brandColors } from "@dt-energy/shared";

for (const [family, regular, bold] of [
  ["Inter", inter, interBold],
  ["Tamil", tamil, tamilBold],
  ["Sinhala", sinhala, sinhalaBold],
]) {
  Font.register({
    family,
    fonts: [
      { src: regular, fontWeight: 400 },
      { src: bold, fontWeight: 700 },
    ],
  });
}
// The library may break a word only with a hyphen, and <Words> makes that too costly.
Font.registerHyphenationCallback((word) => [{ string: word, hyphen: "-" }]);

/** The fonts of the website that these words need. A name can be in another script than the page. */
export function fontsFor(words: string): string[] {
  const fonts = ["Inter"];
  if (/\p{Script=Tamil}/u.test(words)) fonts.push("Tamil");
  if (/\p{Script=Sinhala}/u.test(words)) fonts.push("Sinhala");
  return fonts;
}

const pageWidth = 595.28;
const headerHeight = 100;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: headerHeight,
    paddingHorizontal: 44,
  },
  shape: { position: "absolute", top: 0, left: 0, width: pageWidth, height: headerHeight },
  logo: { width: 122 },
  title: { color: "#fff", fontSize: 21, fontWeight: 700, lineHeight: 1.3 },
});

/**
 * Text that breaks only at spaces. With a low penalty, a line could also end where the font changes,
 * such as before the full stop of a Tamil sentence. The invisible space comes from Inter and puts
 * words in all three languages at the same height.
 */
export function Words({ style, children }: { style?: TextProps["style"]; children: ReactNode }) {
  return (
    <Text style={style} hyphenationPenalty={10_000}>
      {"\u200b"}
      {children}
    </Text>
  );
}

/** The top of an A4 page, with one round corner like the leaf in the logo. */
export function PdfHeader({ title }: { title: string }) {
  return (
    <View style={styles.header}>
      <Svg style={styles.shape} viewBox={`0 0 ${pageWidth} ${headerHeight}`}>
        <Defs>
          <LinearGradient id="purple" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={brandColors.purpleDark} />
            <Stop offset="1" stopColor={brandColors.magenta} />
          </LinearGradient>
        </Defs>
        <Path
          d={`M0 0H${pageWidth}V${headerHeight - 48}a48 48 0 0 1 -48 48H0z`}
          fill="url('#purple')"
        />
      </Svg>
      <PdfImage style={styles.logo} src="/images/logo-white.png" />
      <Words style={styles.title}>{title}</Words>
    </View>
  );
}

export function QrCode({ content, size }: { content: string; size: number }) {
  const code = encode(content, { ecc: "M", border: 0 });
  // One shape, so that no thin lines show between the squares.
  const squares = code.data.flatMap((row, y) =>
    row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")),
  );
  return (
    <Svg style={{ width: size, height: size }} viewBox={`0 0 ${code.size} ${code.size}`}>
      <Path d={squares.join("")} fill={brandColors.ink} />
    </Svg>
  );
}
