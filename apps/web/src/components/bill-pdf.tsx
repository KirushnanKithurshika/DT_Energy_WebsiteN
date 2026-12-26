import { Document, Link, Page, StyleSheet, View, pdf, type ViewProps } from "@react-pdf/renderer";
import {
  brandColors,
  company,
  dayInSriLanka,
  fill,
  formatDate,
  type BillingScheme,
  type ElectricityBill,
  type ElectricityRates,
  type Messages,
  type SolarEstimate,
} from "@dt-energy/shared";
import { formatNumber, formatQuantity, formatRupees } from "@/lib/numbers";
import { PdfHeader, QrCode, Words, fontsFor } from "./pdf-parts";

/** The messages that the PDF needs. */
export type BillPdfText = Pick<
  Messages,
  "billPdf" | "billCalculator" | "calculator" | "electricityRates" | "dates" | "contactPage"
>;

/** What the calculator worked out, and from what. */
export interface BillResult {
  scheme: BillingScheme;
  units: number;
  /** Missing for time-of-use customers, because their bill doesn't depend on it. */
  days?: number;
  bill: ElectricityBill;
  system: SolarEstimate;
  rates: ElectricityRates;
  /** Whether we couldn't check for newer rates. */
  ratesFailed: boolean;
}

/** Makes the PDF on the customer's own device, so nothing that they enter is sent anywhere. */
export async function createBillPdf(
  result: BillResult,
  name: string,
  text: BillPdfText,
): Promise<File> {
  const date = dayInSriLanka();
  const reference = newReference(date);
  const blob = await pdf(
    <BillPdf result={result} name={name} text={text} date={date} reference={reference} />,
  ).toBlob();
  return new File([blob], `electricity-bill-estimate-${reference}.pdf`, { type: blob.type });
}

/** The date and four characters. None of them look alike, and without vowels they make no words. */
function newReference(date: string): string {
  const characters = "CDFHJKLMNPQRTVWX23456789";
  const code = Array.from(
    { length: 4 },
    () => characters[Math.floor(Math.random() * characters.length)],
  );
  return `DT-${date.replaceAll("-", "")}-${code.join("")}`;
}

const { purple, lavender, lavenderStrong, ink, inkSoft } = brandColors;

const styles = StyleSheet.create({
  page: { color: ink, fontSize: 10.5, lineHeight: 1.4 },
  // The parts share the space that a short bill leaves.
  body: {
    flexGrow: 1,
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 44,
    paddingVertical: 22,
  },
  columns: { flexDirection: "row", gap: 18 },
  column: { flexGrow: 1, flexBasis: 0 },
  wideColumn: { flexGrow: 1.8, flexBasis: 0 },
  small: { color: inkSoft, fontSize: 9, lineHeight: 1.4 },
  strong: { fontWeight: 700 },
  heading: { fontSize: 12.5, fontWeight: 700, lineHeight: 1.3 },
  figure: { color: purple, fontSize: 32, fontWeight: 700, lineHeight: 1.25 },
  row: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 4.5,
    borderTopWidth: 0.75,
    borderColor: lavenderStrong,
  },
  number: { width: 78, textAlign: "right", fontFeatureSettings: ["tnum"] },
  amount: { width: 132, textAlign: "right", fontFeatureSettings: ["tnum"] },
  columnNames: { borderTopWidth: 0, marginTop: 4, color: inkSoft, fontSize: 9, lineHeight: 1.4 },
  sameCharge: { borderTopWidth: 0, paddingTop: 0 },
  total: {
    borderTopWidth: 1.5,
    borderColor: purple,
    color: purple,
    fontSize: 12.5,
    fontWeight: 700,
    lineHeight: 1.3,
  },
  solar: {
    flexDirection: "row",
    gap: 18,
    padding: 20,
    borderRadius: 5,
    borderTopRightRadius: 44,
    borderBottomLeftRadius: 44,
    backgroundColor: lavender,
  },
  link: { color: purple, textDecoration: "none" },
  scan: { flexDirection: "row", alignItems: "center", gap: 14 },
  scanText: { width: 100, fontSize: 9, lineHeight: 1.4, textAlign: "right" },
});

function BillPdf({
  result: { scheme, units, days, bill, system, rates, ratesFailed },
  name,
  text,
  date,
  reference,
}: {
  result: BillResult;
  name: string;
  text: BillPdfText;
  date: string;
  reference: string;
}) {
  const { billPdf, billCalculator, calculator, electricityRates, dates, contactPage } = text;
  const isHome = scheme === "DOMESTIC" || scheme === "DOMESTIC_TIME";
  const size = formatNumber(system.capacityKw);
  const message = fill(billPdf.quoteMessage, { size, reference });
  const whatsApp = `${company.whatsappUrl}?text=${encodeURIComponent(message)}`;

  return (
    <Document
      title={`${billPdf.title} ${reference}`}
      author={company.name}
      language={document.documentElement.lang}
    >
      <Page size="A4" style={[styles.page, { fontFamily: fontsFor(billPdf.title + name) }]}>
        <PdfHeader title={billPdf.title} />

        <View style={styles.body}>
          {/* An empty column keeps the two rows in line. */}
          <View style={{ gap: 12 }}>
            <View style={styles.columns}>
              {name && <Fact label={billPdf.customer} value={name} style={styles.wideColumn} />}
              <Fact
                label={billPdf.date}
                value={formatDate(date, dates)}
                style={name ? styles.column : styles.wideColumn}
              />
              <Fact label={billPdf.reference} value={reference} style={styles.column} />
              {!name && <View style={styles.column} />}
            </View>
            <View style={styles.columns}>
              <Fact
                label={billCalculator.scheme}
                value={billCalculator.schemes[scheme]}
                style={styles.wideColumn}
              />
              <Fact
                label={billCalculator.units}
                value={formatNumber(units)}
                style={styles.column}
              />
              {days ? (
                <Fact label={billCalculator.days} value={String(days)} style={styles.column} />
              ) : (
                <View style={styles.column} />
              )}
            </View>
          </View>

          <View>
            <Words style={styles.heading}>{billCalculator.result}</Words>
            <Words style={styles.figure}>
              {fill(billCalculator.rupees, { amount: formatNumber(bill.total) })}
            </Words>
            <Charges bill={bill} text={text} />
          </View>

          <View style={styles.solar}>
            <View style={styles.column}>
              <Words style={styles.heading}>{calculator.result}</Words>
              <Words style={styles.figure}>{fill(calculator.size, { size })}</Words>
            </View>
            <View style={[styles.wideColumn, { gap: 8 }]}>
              <Fact
                label={calculator.generate}
                value={fill(calculator.monthlyUnits, { units: formatNumber(system.monthlyUnits) })}
              />
              {isHome && (
                <>
                  <Fact
                    label={calculator.earn}
                    value={fill(calculator.monthlyRupees, {
                      amount: formatNumber(system.monthlyIncome),
                    })}
                  />
                  <Words style={styles.small}>
                    {fill(billPdf.income, {
                      rate: formatRupees(system.monthlyIncome / system.monthlyUnits),
                    })}
                  </Words>
                </>
              )}
            </View>
          </View>

          <View style={styles.columns}>
            <View style={[styles.column, { gap: 4 }]}>
              <Words style={styles.heading}>{calculator.quoteButton}</Words>
              <Words>
                {contactPage.phone}: <PlainLink to={company.phone} />
              </Words>
              <Words>
                {contactPage.email}: <PlainLink to={company.email} />
              </Words>
              <Words>
                <PlainLink to={{ label: new URL(company.siteUrl).host, href: company.siteUrl }} />
              </Words>
            </View>
            <Link src={whatsApp} style={[styles.link, styles.scan]}>
              <Words style={styles.scanText}>{billPdf.whatsApp}</Words>
              <QrCode content={whatsApp} size={92} />
            </Link>
          </View>

          <Words style={styles.small}>
            {billPdf.note}{" "}
            {fill(electricityRates.from, { date: formatDate(rates.startsOn, dates) })}
            {ratesFailed && ` ${electricityRates.notChecked}`}
          </Words>
        </View>
      </Page>
    </Document>
  );
}

function Fact({
  label,
  value,
  style,
}: {
  label: string;
  value: string;
  style?: ViewProps["style"];
}) {
  return (
    <View style={style}>
      <Words style={styles.small}>{label}</Words>
      <Words style={styles.strong}>{value}</Words>
    </View>
  );
}

function Charges({
  bill,
  text: { billPdf, billCalculator },
}: {
  bill: ElectricityBill;
  text: BillPdfText;
}) {
  const { columns, use, fixedCharge, levy, total } = billCalculator;
  return (
    <>
      <Row
        cells={[billPdf.charge, columns.units, columns.rate, columns.amount]}
        style={styles.columnNames}
      />
      {bill.lines.map(({ of, quantity, rate, amount }, index) => {
        const numbers = [formatQuantity(quantity), formatRupees(rate), formatRupees(amount)];
        if (of !== "block") return <Row key={of} cells={[use[of], ...numbers]} />;
        return index === 0 ? (
          <Row key={index} cells={[billPdf.energyCharge, ...numbers]} />
        ) : (
          <Row key={index} cells={["", ...numbers]} style={styles.sameCharge} />
        );
      })}
      <Row cells={[fixedCharge, formatRupees(bill.fixedCharge)]} />
      <Row cells={[levy, formatRupees(bill.levy)]} />
      <Row cells={[total, formatRupees(bill.total)]} style={styles.total} />
    </>
  );
}

/** The charge, then its numbers. The last number is always the amount. */
function Row({
  cells: [charge, ...numbers],
  style = {},
}: {
  cells: string[];
  style?: Exclude<ViewProps["style"], undefined>;
}) {
  const amount = numbers.pop();
  return (
    <View style={[styles.row, style].flat()}>
      <Words style={{ flex: 1 }}>{charge}</Words>
      {numbers.map((number, index) => (
        <Words key={index} style={styles.number}>
          {number}
        </Words>
      ))}
      <Words style={styles.amount}>{amount}</Words>
    </View>
  );
}

function PlainLink({ to: { label, href } }: { to: { label: string; href: string } }) {
  return (
    <Link src={href} style={styles.link}>
      {label}
    </Link>
  );
}
