import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Image } from "react-native";
import { createCat } from "@/services/cats";
import { getSignedUploadUrl, processImage, uploadToR2 } from "@/lib/upload";
import { supabase } from "@/lib/supabase";
import { CreateCatForm } from "@/lib/validations";

type CreateCatInput = CreateCatForm & {
  photoUri: string;
  photoType: string;
  photoSize: number;
  photoWidth?: number;
  photoHeight?: number;
  campus_id: string;
};

const useCreateCat = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreateCatInput) => {
      let originalWidth = input.photoWidth;
      if (!originalWidth) {
        const size = await new Promise<{ width: number }>((resolve, reject) => {
          Image.getSize(input.photoUri, (w) => resolve({ width: w }), reject);
        });
        originalWidth = size.width;
      }

      const processed = await processImage(input.photoUri, originalWidth);

      const { signedUrl, publicUrl } = await getSignedUploadUrl(
        processed.type,
        input.photoSize,
        "cats",
      );

      await uploadToR2(signedUrl, processed.uri, processed.type);

      const cat = await createCat({
        name: input.name,
        breed: input.breed,
        gender: input.gender,
        is_neutered: input.is_neutered,
        location_name: input.location_name,
        description: input.description,
        campus_id: input.campus_id,
      });

      const { error: rpcError } = await supabase.rpc("add_cat_image", {
        p_cat_id: cat.id,
        p_url: publicUrl,
        p_thumbnail_url: publicUrl,
        p_width: processed.width,
        p_height: processed.height,
      });

      if (rpcError) {
        throw new Error("保存图片信息失败：" + rpcError.message);
      }

      return cat;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["cats"] });
    },
  });
};

export { useCreateCat };
