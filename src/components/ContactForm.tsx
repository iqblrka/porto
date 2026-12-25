"use client";
import { ChevronRight } from "lucide-react";
import React from "react";
import { Label } from "./ui/label";
import { Input } from "./ui/ace-input";
import { Textarea } from "./ui/ace-textarea";
import { Button } from "./ui/button";
import { config } from "@/data/config";

const ContactForm = () => {
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [message, setMessage] = React.useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Halo Iqbal — dari ${fullName || "pengunjung portofolio"}`);
    const body = encodeURIComponent(`${message}\n\n— ${fullName}${email ? ` (${email})` : ""}`);
    window.location.href = `mailto:${config.email}?subject=${subject}&body=${body}`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="fullName">Nama</Label>
        <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Nama kamu" required />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@contoh.com" />
      </div>
      <div>
        <Label htmlFor="message">Pesan</Label>
        <Textarea id="message" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Halo Iqbal, saya ingin…" required />
      </div>
      <Button type="submit" className="w-full">
        Kirim Email <ChevronRight className="ml-2 h-4 w-4" />
      </Button>
    </form>
  );
};
export default ContactForm;
