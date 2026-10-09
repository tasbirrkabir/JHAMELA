import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";

interface ExportOptions {
  fileName?: string;
  pixelRatio?: number;
  backgroundColor?: string;
}

/**
 * Downloads a DOM element as a high-resolution PNG image.
 */
export async function downloadElementAsPng(
  elementId: string,
  options: ExportOptions = {}
): Promise<boolean> {
  const { fileName = "jhamela-card.png", pixelRatio = 2, backgroundColor } = options;
  const element = document.getElementById(elementId);
  if (!element) {
    toast.error("কার্ড উপাদানটি পাওয়া যায়নি।");
    return false;
  }

  const toastId = toast.loading("কার্ড তৈরি হচ্ছে...");

  try {
    const dataUrl = await toPng(element, {
      cacheBust: true,
      pixelRatio,
      backgroundColor: backgroundColor || undefined,
      filter: (node) => {
        // Exclude elements with class 'no-export'
        if (node instanceof HTMLElement && node.classList.contains("no-export")) {
          return false;
        }
        return true;
      },
    });

    const link = document.createElement("a");
    link.download = fileName.endsWith(".png") ? fileName : `${fileName}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("কার্ড ডাউনলোড সম্পন্ন হয়েছে!", { id: toastId });
    return true;
  } catch (err) {
    console.error("Failed to export card as PNG:", err);
    toast.error("কার্ড ডাউনলোড করতে ব্যর্থ হয়েছে। অনুগ্রহ করে স্ক্রিনশট নিন।", { id: toastId });
    return false;
  }
}

/**
 * Copies a DOM element as an image directly to the clipboard.
 */
export async function copyElementAsImage(
  elementId: string,
  options: ExportOptions = {}
): Promise<boolean> {
  const { pixelRatio = 2, backgroundColor } = options;
  const element = document.getElementById(elementId);
  if (!element) {
    toast.error("কার্ড উপাদানটি পাওয়া যায়নি।");
    return false;
  }

  const toastId = toast.loading("ছবি ক্লিপবোর্ডে কপি হচ্ছে...");

  try {
    const blob = await toBlob(element, {
      cacheBust: true,
      pixelRatio,
      backgroundColor: backgroundColor || undefined,
      filter: (node) => {
        if (node instanceof HTMLElement && node.classList.contains("no-export")) {
          return false;
        }
        return true;
      },
    });

    if (!blob) {
      throw new Error("Blob creation failed");
    }

    if (navigator.clipboard && typeof ClipboardItem !== "undefined") {
      await navigator.clipboard.write([
        new ClipboardItem({
          "image/png": blob,
        }),
      ]);
      toast.success("কার্ডের ছবি ক্লিপবোর্ডে কপি হয়েছে! মেসেঞ্জারে সরাসরি পেস্ট করুন।", { id: toastId });
      return true;
    } else {
      // Fallback to downloading
      const link = document.createElement("a");
      link.download = "jhamela-card.png";
      link.href = URL.createObjectURL(blob);
      link.click();
      toast.info("সরাসরি ক্লিপবোর্ড সমর্থন না থাকায় ইমেজ ডাউনলোড করা হয়েছে।", { id: toastId });
      return true;
    }
  } catch (err) {
    console.error("Failed to copy image to clipboard:", err);
    toast.error("ক্লিপবোর্ডে ছবি কপি করা সম্ভব হয়নি। ডাউনলোড অপশন ব্যবহার করুন।", { id: toastId });
    return false;
  }
}
