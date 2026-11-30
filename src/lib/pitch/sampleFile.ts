/** Load the shipped 1-second A4 fixture into a file input. */
export const SAMPLE_A4_URL = "/testdata/a4-440hz-1s-44100-mono.wav";
export const SAMPLE_A4_NAME = "a4-440hz-1s-44100-mono.wav";

export async function fetchSampleFile(fetchImpl: typeof fetch = fetch): Promise<File> {
  const res = await fetchImpl(SAMPLE_A4_URL);
  if (!res.ok) throw new Error("The sample could not be loaded.");
  const blob = await res.blob();
  return new File([blob], SAMPLE_A4_NAME, { type: "audio/wav" });
}

export async function loadSampleFile(fileInput: HTMLInputElement, fetchImpl: typeof fetch = fetch): Promise<void> {
  const file = await fetchSampleFile(fetchImpl);
  if (typeof DataTransfer !== "function") throw new Error("The sample could not be loaded.");
  const list = new DataTransfer();
  list.items.add(file);
  fileInput.files = list.files;
  fileInput.dispatchEvent(new Event("change", { bubbles: true }));
}
