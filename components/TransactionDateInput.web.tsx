import { colors, radius } from "@/constants/theme";
import React from "react";

type Props = {
  value: Date;
  onChange: (date: Date) => void;
  maximumDate?: Date;
};

const formatDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDisplayDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}年${month}月${day}日`;
};

const TransactionDateInput = ({ value, onChange, maximumDate }: Props) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const dateString = event.currentTarget.value;

    if (!dateString) return;

    const [year, month, day] = dateString.split("-").map(Number);

    const selectedDate = new Date(year, month - 1, day);

    if (
      selectedDate.getFullYear() !== year ||
      selectedDate.getMonth() !== month - 1 ||
      selectedDate.getDate() !== day
    ) {
      return;
    }

    if (maximumDate) {
      const max = new Date(
        maximumDate.getFullYear(),
        maximumDate.getMonth(),
        maximumDate.getDate(),
      );

      if (selectedDate > max) return;
    }

    onChange(selectedDate);
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 54,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        padding: "0 15px",
        overflow: "hidden",
        backgroundColor: colors.neutral800,
        border: `1px solid ${colors.neutral300}`,
        borderRadius: radius._15,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          color: colors.white,
          fontSize: 14,
          fontFamily: "inherit",
          lineHeight: "20px",
          pointerEvents: "none",
        }}
      >
        {formatDisplayDate(value)}
      </span>

      <input
        type="date"
        aria-label="Transaction Date"
        value={formatDate(value)}
        max={maximumDate ? formatDate(maximumDate) : undefined}
        onChange={handleChange}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          margin: 0,
          padding: 0,
          opacity: 0,
          cursor: "pointer",
        }}
      />
    </div>
  );
};

export default TransactionDateInput;
