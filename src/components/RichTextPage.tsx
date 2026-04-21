"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { toast } from "sonner";
import {
  useGetPrivacyQuery,
  useGetAboutUsQuery,
  useUpdateStaticDataMutation,
} from "@/redux/api/adminApi"; // adjust path

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ align: [] }],
    [
      { list: "ordered" },
      { list: "bullet" },
      { indent: "-1" },
      { indent: "+1" },
    ],
    ["link", "video"],
    ["code-block", "clean"],
  ],
};

type PageKey = "privacy_policy" | "about_us";

interface RichTextPageProps {
  title: string;
  pageKey: PageKey;
}

const RichTextPage = ({ title, pageKey }: RichTextPageProps) => {
  const isPrivacy = pageKey === "privacy_policy";

  const { data: privacyRes, isLoading: privacyLoading } = useGetPrivacyQuery(
    {},
    { skip: !isPrivacy },
  );
  const { data: aboutRes, isLoading: aboutLoading } = useGetAboutUsQuery(
    {},
    { skip: isPrivacy },
  );
  const [updateStaticData, { isLoading: isSaving }] =
    useUpdateStaticDataMutation();

  const serverContent = isPrivacy
    ? privacyRes?.data?.content
    : aboutRes?.data?.content;
  const isLoading = isPrivacy ? privacyLoading : aboutLoading;

  const [content, setContent] = useState("");

  // Populate editor once data arrives
  useEffect(() => {
    if (serverContent !== undefined) setContent(serverContent);
  }, [serverContent]);

  const handlePublish = async () => {
    try {
      await updateStaticData({ key: pageKey, content }).unwrap();
      toast.success(`${title} updated successfully`);
    } catch {
      toast.error(`Failed to update ${title}`);
    }
  };

  return (
    <div>
      <div className="border border-border rounded-xl bg-card p-6">
        <h1 className="text-2xl font-bold text-foreground mb-4">{title}</h1>
        {isLoading ? (
          <p className="text-sm text-muted-foreground py-10 text-center">
            Loading…
          </p>
        ) : (
          <ReactQuill
            theme="snow"
            value={content}
            onChange={(val) => {
              if (val !== content) setContent(val);
            }}
            modules={quillModules}
            className="[&_.ql-container]:min-h-[400px] [&_.ql-editor]:min-h-[400px]"
          />
        )}
      </div>
      <div className="flex justify-center mt-6">
        <Button
          className="w-full max-w-xs rounded-full"
          onClick={handlePublish}
          disabled={isSaving || isLoading}
        >
          {isSaving ? "Saving…" : "Publish"}
        </Button>
      </div>
    </div>
  );
};

export default RichTextPage;
