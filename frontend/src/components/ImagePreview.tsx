type ImagePreviewProps = {
  src: string;
  alt?: string;
};

export default function ImagePreview({ src, alt = "Uploaded garment preview" }: ImagePreviewProps) {
  return (
    <div className="preview-frame">
      <img className="preview-img" src={src} alt={alt} />
    </div>
  );
}
