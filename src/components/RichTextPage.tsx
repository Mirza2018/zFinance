import { useState } from "react";
import { Button } from "@/components/ui/button";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ color: [] }, { background: [] }],
    [{ align: [] }],
    [{ list: "ordered" }, { list: "bullet" }, { indent: "-1" }, { indent: "+1" }],
    ["link", "video"],
    ["code-block", "clean"],
  ],
};

interface RichTextPageProps {
  title: string;
}

const RichTextPage = ({ title }: RichTextPageProps) => {
  const [content, setContent] = useState(
    "<p>Lorem ipsum dolor sit amet consectetur. Fringilla a cras vitae orci. Egestas duis id nisl sed ante congue scelerisque. Eleifend facilisis aliquet tempus morbi leo sagittis. Pellentesque odio amet turpis habitant.</p><p>Lorem ipsum dolor sit amet consectetur. Fringilla a cras vitae orci. Egestas duis id nisl sed ante congue scelerisque. Eleifend facilisis aliquet tempus morbi leo sagittis. Pellentesque odio amet turpis habitant.</p>"
  );

  return (
    <div>
      <div className="border border-border rounded-xl bg-card p-6">
        <h1 className="text-2xl font-bold text-foreground mb-4">{title}</h1>
        <ReactQuill
          theme="snow"
          value={content}
          onChange={setContent}
          modules={quillModules}
          className="[&_.ql-container]:min-h-[400px] [&_.ql-editor]:min-h-[400px]"
        />
      </div>
      <div className="flex justify-center mt-6">
        <Button className="w-full max-w-xs">Publish</Button>
      </div>
    </div>
  );
};

export default RichTextPage;
