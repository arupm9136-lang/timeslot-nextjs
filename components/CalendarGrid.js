"use client";
import React, { useState, useMemo } from "react";
import availabilityUK from "../data/availability";
import bookedSlots from "../data/bookings";
import { convertUKtoLocal, format12Hour } from "../utils/timeUtils";
import styles from "./CalendarGrid.module.css";

export default function CalendarGrid() {
  const days = useMemo(() => {
    const today = new Date();
    const todayIndex = today.getDay();
    const offsetToSat = (6 - todayIndex + 7) % 7;
    const start = new Date(today);
    start.setDate(today.getDate() + offsetToSat);

    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, []);
  const [selected, setSelected] = useState([]);

  

  const convertedSlots = useMemo(() => {
    if (days.length === 0) return {};

    const localSlots = {};

    days.forEach((day) => {
      const dayName = day.toLocaleDateString("en-GB", { weekday: "short" });
      const dayKey = day.toLocaleDateString("en-GB");
      const dayKeyDash = dayKey.split("/").join("-");
      const ukSlots = availabilityUK[dayName]?.slots || [];
      const slots = [];

      ukSlots.forEach((time) => {
        const ukDateIso = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(
          2,
          "0"
        )}-${String(day.getDate()).padStart(2, "0")}`;
        const converted = convertUKtoLocal(ukDateIso, time);
        slots.push({
          localTime: converted.localTime,
          displayTime: format12Hour(converted.localTime),
          ukTime: time,
          date: dayKey,
          bookingKey: dayKeyDash,
        });
      });

      localSlots[dayKey] = slots;
    });

    return localSlots;
  }, [days]);
  const lastSelected = selected.length > 0 ? selected[selected.length - 1] : null;
  const lastSelectedDateObj = lastSelected
    ? (() => {
        const parts = lastSelected.date.split("/");
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const year = parseInt(parts[2], 10);
        return new Date(year, month, day);
      })()
    : null;

  const isWithin24Hours = (slotDate, slotTime) => {
    const now = new Date();

    let target;
    if (slotDate instanceof Date) {
      target = new Date(slotDate);
    } else if (typeof slotDate === "string") {
      const parts = slotDate.split("/");
      // dd/mm/yyyy
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const year = parseInt(parts[2], 10);
      const [h, m] = slotTime.split(":").map((v) => parseInt(v, 10));
      target = new Date(year, month, day, h, m, 0);
    } else {
      target = new Date(slotDate);
    }

    return target - now < 24 * 60 * 60 * 1000;
  };

  const handleSelect = (slot) => {
    const key = `${slot.date}-${slot.localTime}`;
    setSelected((prev) =>
      prev.some((s) => s.key === key)
        ? prev.filter((s) => s.key !== key)
        : prev.length < 15
        ? [...prev, { key, ...slot }]
        : prev
    );
  };

  const handleBook = () => {
    const formatted = selected.map((s) => ({
      selectedSlot: s.date,
      displayTime: s.displayTime,
      specialistTime: `${s.ukTime} UK`,
    }));
    console.log(formatted);
    alert(`Check console for booked slots ✅`);
  };

  return (
    <div className={styles.calendarContainer}>
      <div className={styles.headerRow}>
        {days.map((day) => {
          const dayName = day.toLocaleDateString("en-GB", { weekday: "short" });
          const dateNum = day.getDate();
          return (
            <div key={day.toISOString()} className={styles.dayHeader}>
              <div className={styles.weekday}>{dayName}</div>
              <div className={styles.date}>{dateNum}</div>
            </div>
          );
        })}
      </div>

      <div className={styles.slotsGrid}>
        {days.map((day) => {
          const dateKey = day.toLocaleDateString("en-GB");
          const slots = convertedSlots[dateKey] || [];

          return (
            <div key={dateKey} className={styles.dayColumn}>
              {slots.length === 0 ? (
                <div className={styles.noSlots}>No Slots</div>
              ) : (
                slots.map((slot, i) => {
                  const isDisabled =
                    isWithin24Hours(day, slot.localTime) ||
                    bookedSlots[slot.bookingKey]?.[slot.ukTime] === "booked";
                  const isSelected = selected.some(
                    (s) => s.key === `${slot.date}-${slot.localTime}`
                  );
                  return (
                    <button
                      key={i}
                      className={`${styles.slotButton} ${
                        isSelected ? styles.selected : ""
                      } ${isDisabled ? styles.disabled : ""}`}
                      disabled={isDisabled}
                      onClick={() => handleSelect(slot)}
                    >
                      {slot.displayTime}
                    </button>
                  );
                })
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.bookSection}>
        {selected.length > 0 && lastSelectedDateObj && (
          <div className={styles.selectedSlot}>
            {lastSelectedDateObj.toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}{" "}
            ({lastSelected.displayTime})
          </div>
        )}
        <button
          onClick={handleBook}
          className={styles.bookBtn}
          disabled={selected.length === 0}
        >
          Book Now ({selected.length})
        </button>
      </div>
    </div>
  );
}
