const LONGEST = 1600;

/**
 * Makes a photo small enough to send on mobile data. Drawing it again also leaves
 * behind hidden details, such as where it was taken.
 */
export async function shrinkPhoto(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type))
    throw new Error("Choose a JPG, PNG or WebP photo.");
  const broken = () => new Error("We couldn’t open that photo. Try another one.");

  const picture = await createImageBitmap(file).catch(() => {
    throw broken();
  });
  const scale = Math.min(1, LONGEST / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  const paper = canvas.getContext("2d");
  if (!paper) throw broken();
  // JPG has no see-through parts. Without this they would turn black.
  paper.fillStyle = "#fff";
  paper.fillRect(0, 0, canvas.width, canvas.height);
  paper.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();

  const blob = await new Promise<Blob | null>((done) =>
    canvas.toBlob(done, "image/jpeg", 0.85),
  );
  if (!blob) throw broken();
  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}
