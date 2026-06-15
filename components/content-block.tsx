"use client";

import { CopyButton } from "@/components/copy-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ContentBlockProps = {
  title: string;
  value: string | string[];
  accent?: "orange" | "teal" | "blue";
};

const accents = {
  orange: "border-l-primary",
  teal: "border-l-secondary",
  blue: "border-l-accent"
};

export function ContentBlock({ title, value, accent = "orange" }: ContentBlockProps) {
  const text = Array.isArray(value) ? value.join("\n") : value;

  return (
    <Card className={cn("border-l-4", accents[accent])}>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <CardTitle className="text-base">{title}</CardTitle>
        <CopyButton value={text} />
      </CardHeader>
      <CardContent>
        {Array.isArray(value) ? (
          <ul className="space-y-2 text-sm leading-6">
            {value.map((item) => (
              <li key={item} className="rounded-md bg-muted/70 px-3 py-2">
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <pre className="copyable-scroll max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted/70 p-3 text-sm leading-6 text-foreground">
            {value}
          </pre>
        )}
      </CardContent>
    </Card>
  );
}
