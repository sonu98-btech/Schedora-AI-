"use client";

import { useState } from "react";

export function InstitutionLogoInput({ defaultValue }: { defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);

  function selectFile(file: File | undefined) {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result || file.type !== "image/webp") {
        setValue(result);
        return;
      }
      const image = new Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        canvas.getContext("2d")?.drawImage(image, 0, 0);
        setValue(canvas.toDataURL("image/png"));
      };
      image.src = result;
    };
    reader.readAsDataURL(file);
  }

  return <>
    <label>Institute logo (PNG, JPG, or WebP)<input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => selectFile(event.target.files?.[0])} /></label>
    <input type="hidden" name="logoUrl" value={value} />
  </>;
}
