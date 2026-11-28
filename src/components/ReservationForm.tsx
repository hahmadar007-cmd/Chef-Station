"use client";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";
import { useState, FormEvent } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RESTAURANT_INFO } from "@/data/menuData";

const ReservationForm = () => {
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [branch, setBranch] = useState("Near Taj Masjid, G Magnolia Park, Gujranwala");
  const [guests, setGuests] = useState("2");
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-y-8">
      <div className="grid gap-[24px]">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-[24px]">
          <div>
            <label htmlFor="firstname">Full Name</label>
            <Input
              id="firstname"
              type="text"
              placeholder="Your name"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value);
                setSubmitted(false);
              }}
              required
            />
          </div>

          <div>
            <label htmlFor="phone">Phone / WhatsApp</label>
            <Input
              id="phone"
              type="tel"
              placeholder="+92 3XX XXXXXXX"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                setSubmitted(false);
              }}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-[24px]">
          <div>
            <Label>Branch</Label>
            <Select
              value={branch}
              onValueChange={(val) => {
                setBranch(val);
                setSubmitted(false);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Choose branch" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Gujranwala Branches</SelectLabel>
                  {RESTAURANT_INFO.branches.map((b) => (
                    <SelectItem key={b.label} value={b.address}>
                      {b.label} — {b.address}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label>Date</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant={"input"}
                  className={cn("w-full justify-start text-left font-normal")}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => {
                    setDate(d);
                    setSubmitted(false);
                  }}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div>
            <Label>Guests</Label>
            <Select
              value={guests}
              onValueChange={(val) => {
                setGuests(val);
                setSubmitted(false);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="How many people?" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>People</SelectLabel>
                  <SelectItem value="1">1 Person</SelectItem>
                  <SelectItem value="2">2 People</SelectItem>
                  <SelectItem value="4">4 People</SelectItem>
                  <SelectItem value="6">6 People</SelectItem>
                  <SelectItem value="8+">8+ Group / Family</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {submitted && (
        <div className="bg-green/25 border border-green text-white px-5 py-4 rounded text-sm leading-6">
          Table request prepared for{" "}
          <span className="font-semibold text-orange">
            {firstName || "Guest"}
          </span>{" "}
          ({guests} guests) on{" "}
          <span className="font-semibold">
            {date ? format(date, "PPP") : "selected date"}
          </span>{" "}
          at <span className="font-semibold">{branch}</span>. For instant
          confirmation or home delivery, call/WhatsApp{" "}
          <a
            href={RESTAURANT_INFO.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-orange font-semibold"
          >
            {RESTAURANT_INFO.phone}
          </a>
          .
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-white/70 text-xs">
          Direct Order & Delivery Hotline:{" "}
          <span className="text-orange font-semibold">
            {RESTAURANT_INFO.phone}
          </span>
        </p>
        <Button
          type="submit"
          className="uppercase w-full sm:w-auto rounded"
        >
          Book a table
        </Button>
      </div>
    </form>
  );
};

export default ReservationForm;
