"use client";
import { motion } from "framer-motion";
import { fadeIn } from "../../variants";
import ReservationForm from "./ReservationForm";

const Reservation = () => {
  return (
    <motion.section
      variants={fadeIn("up", 0.3)}
      initial="hidden"
      whileInView={"show"}
      viewport={{ once: false, amount: 0.2 }}
      id="reservation"
      style={{
        backgroundImage:
          "linear-gradient(rgba(27, 33, 28, 0.55), rgba(27, 33, 28, 0.65)), url('/menu/deal-wings-feast.jpg')",
      }}
      className="xl:my-28 xl:min-h-[820px] bg-cover bg-center xl:flex xl:flex-col text-white xl:justify-end xl:items-end"
    >
      <motion.div
        variants={fadeIn("up", 0.3)}
        initial="hidden"
        whileInView={"show"}
        viewport={{ once: false, amount: 0.3 }}
        className="bg-black w-full xl:max-w-[868px] min-h-[518px] p-8 md:p-12 md:m-14 shadow-2xl"
      >
        <p className="text-orange text-xs font-semibold uppercase tracking-widest mb-2">
          Dine-In • Take Away • Home Delivery
        </p>
        <h2 className="mb-8 capitalize text-white">Book a Table</h2>
        <ReservationForm />
      </motion.div>
    </motion.section>
  );
};

export default Reservation;
