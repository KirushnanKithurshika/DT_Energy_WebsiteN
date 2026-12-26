import { createWorker, OEM, PSM, type Worker } from "tesseract.js";
import {
  dayInSriLanka,
  lastFullDay,
  readScreenshot,
  type ScreenshotDetails,
  type Word,
} from "@dt-energy/shared";

/** The reader, its engine, and what English letters look like. They are about 4.5 MB together. */
const files = {
  reader: new URL("tesseract.js/dist/worker.min.js", import.meta.url).href,
  engine: new URL("tesseract.js-core/tesseract-core-simd-lstm.wasm.js", import.meta.url).href,
  letters: new URL("@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", import.meta.url)
    .href,
};

/** The reader doesn't always say that it failed, for example when a phone runs out of memory. */
const longestWait = 90_000;

/** What was found in a picture. The positions fit a picture of this width and height. */
export interface PictureDetails extends ScreenshotDetails {
  width: number;
  height: number;
  /** How much larger that is than a comfortable size for people. */
  scale: number;
}

/** Downloads the reader. The browser keeps it, so this is only slow the first time. */
export async function loadReader() {
  await Promise.all(
    Object.values(files).map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`${response.status} for ${url}`);
      await response.arrayBuffer();
    }),
  );
}

/** Reads a screenshot of an inverter app on the customer's own device. It is not sent anywhere. */
export async function readPicture(file: File): Promise<PictureDetails> {
  const picture = await createImageBitmap(file);
  const { width, scale } = sizeForReader(picture);
  const height = Math.round((picture.height / picture.width) * width);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.imageSmoothingQuality = "high";
  context.drawImage(picture, 0, 0, width, height);

  await loadReader();
  const tooLong = new Promise<never>((_, reject) =>
    setTimeout(reject, longestWait, new Error("The reader took too long")),
  );
  const details = await Promise.race([
    findDetails(context, dayInSriLanka(file.lastModified)),
    tooLong,
  ]);
  return { ...details, width, height, scale };
}

/** The reader needs letters that are larger than on a real screen. `scale` is how much larger. */
function sizeForReader({ width, height }: ImageBitmap): { width: number; scale: number } {
  const isPhone = height > width * 1.5;
  if (isPhone) return { width: 1200, scale: 2.5 };
  // Computers have small letters, on screens of up to about 2000 pixels.
  const larger = Math.min(Math.max(width < 2000 ? width * 2 : width, 2400), 3840);
  return { width: larger, scale: larger / 1500 };
}

async function findDetails(
  context: CanvasRenderingContext2D,
  pictureDay: string,
): Promise<ScreenshotDetails> {
  const worker = await createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: files.reader,
    corePath: files.engine,
    // The reader adds its own name for the file to this address. Behind the # it does nothing.
    langPath: `${files.letters}#`,
    workerBlobURL: false,
    cacheMethod: "none",
  });
  try {
    await worker.setParameters({
      // The words on these screens stand apart, and not in paragraphs.
      tessedit_pageseg_mode: PSM.SPARSE_TEXT,
      // Without this, the reader's notes look like errors in the browser's console.
      debug_file: "/dev/null",
    });
    const read = async () =>
      readScreenshot(await readWords(worker, context.canvas), pictureDay, lastFullDay());

    const details = await read();
    if (details.capacityKw && details.units) return details;
    darkenColours(context);
    return { ...(await read()), ...details };
  } finally {
    worker.terminate();
  }
}

async function readWords(worker: Worker, canvas: HTMLCanvasElement): Promise<Word[]> {
  const { data } = await worker.recognize(canvas, {}, { blocks: true });
  return (data.blocks ?? [])
    .flatMap(({ paragraphs }) => paragraphs)
    .flatMap(({ lines }) => lines)
    .flatMap(({ words }) => words)
    .map(({ text, bbox: { x0, y0, x1, y1 } }) => ({
      text,
      left: x0,
      top: y0,
      right: x1,
      bottom: y1,
    }));
}

/** Apps often have white text on a bright colour. It is easier to read when the colour is dark. */
function darkenColours(context: CanvasRenderingContext2D) {
  const { width, height } = context.canvas;
  const image = context.getImageData(0, 0, width, height);
  const { data } = image;
  for (let index = 0; index < data.length; index += 4) {
    const darkest = Math.min(data[index], data[index + 1], data[index + 2]);
    data.fill(darkest, index, index + 3);
  }
  context.putImageData(image, 0, 0);
}
