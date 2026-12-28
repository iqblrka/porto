"use client";
import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import ContactForm from "../ContactForm";
import { config } from "@/data/config";
import { SectionHeader } from "./section-header";
import SectionWrapper from "../ui/section-wrapper";

const ContactSection = () => {
  return (
    <SectionWrapper id="contact" className="min-h-screen max-w-7xl mx-auto ">
      <SectionHeader id='contact' className="relative mb-14" title={
        <>
          HUBUNGI <br />
          SAYA
        </>} desc="Terbuka untuk magang, proyek freelance, dan kolaborasi." />
      <div className="grid grid-cols-1 md:grid-cols-2 z-[9999] mx-4">
        <Card className="w-full min-w-0 bg-white/70 dark:bg-black/70 backdrop-blur-sm rounded-xl mt-10 md:mt-20">
          <CardHeader>
            <CardTitle className="text-3xl sm:text-4xl">Kirim Pesan</CardTitle>
            <CardDescription>
              Terbuka untuk magang game/web development. Hubungi saya langsung di{" "}
              <a
                href={`mailto:${config.email}`}
                className="text-gray-200 cursor-can-hover rounded-lg underline break-all"
              >
                {config.email}
              </a>{" "}
              atau isi form ini — akan membuka aplikasi email kamu.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ContactForm />
          </CardContent>
        </Card>
      </div>
    </SectionWrapper>
  );
};
export default ContactSection;
