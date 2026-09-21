import { useState } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import api from "../services/api";
import {
  isValidPhone,
  PHONE_ERROR_MESSAGE,
  ENQUIRER_TYPES,
} from "../utils/validation";
import { useLanguage } from "../context/LanguageContext";

const initialData = {
  name: "",
  phone: "",
  email: "",
  enquirerType: "",
  purpose: "",
  message: "",
};

const ENQUIRER_LABEL_KEYS = {
  Student: "enquirerStudent",
  "Working Professional": "enquirerWorkingProfessional",
  "Business / Office": "enquirerBusinessOffice",
  Other: "enquirerOther",
};

export default function EnquiryForm() {
  const { t } = useLanguage();
  const [data, setData] = useState(initialData);
  const [state, setState] = useState("idle");
  const [phoneError, setPhoneError] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const change = (e) => {
    const { name, value } = e.target;
    setData((d) => ({ ...d, [name]: value }));
    if (name === "phone" && phoneError) setPhoneError("");
  };

  const validatePhone = () => {
    if (data.phone && !isValidPhone(data.phone)) {
      setPhoneError(PHONE_ERROR_MESSAGE);
      return false;
    }
    setPhoneError("");
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!isValidPhone(data.phone)) {
      setPhoneError(PHONE_ERROR_MESSAGE);
      return;
    }
    setState("loading");
    try {
      await api.post("/enquiries", data);
      setState("success");
      setData(initialData);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message || t("enquiryForm.genericError"),
      );
      setState("error");
    }
  };

  if (state === "success")
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
        <CheckCircle2 size={48} className="text-[#E6C77A]" />
        <h2 className="mt-5 text-2xl font-semibold">{t("enquiryForm.enquiryReceived")}</h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-white/45">
          {t("enquiryForm.thankYou")}
        </p>
        <button
          onClick={() => setState("idle")}
          className="mt-6 text-sm text-[#E6C77A]"
        >
          {t("enquiryForm.sendAnother")}
        </button>
      </div>
    );

  return (
    <form onSubmit={submit} className="space-y-5">
      <input
        name="name"
        required
        placeholder={t("enquiryForm.fullName")}
        value={data.name}
        onChange={change}
        className="zavion-input"
      />
      <div>
        <input
          name="phone"
          type="tel"
          required
          placeholder={t("enquiryForm.phonePlaceholder")}
          value={data.phone}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "").slice(0, 10);
            setData((d) => ({ ...d, phone: value }));
            if (phoneError) setPhoneError("");
          }}
          onBlur={validatePhone}
          inputMode="numeric"
          maxLength={10}
          pattern="[6-9][0-9]{9}"
          className={`zavion-input ${phoneError ? "border-red-400/60" : ""}`}
        />
        {phoneError && (
          <p className="mt-1.5 text-xs text-red-300">{phoneError}</p>
        )}
      </div>
      <input
        name="email"
        type="email"
        placeholder={t("enquiryForm.email")}
        value={data.email}
        onChange={change}
        className="zavion-input"
      />
      <select
        name="enquirerType"
        value={data.enquirerType}
        onChange={change}
        className="zavion-input"
      >
        <option value="">{t("enquiryForm.iAmA")}</option>
        {ENQUIRER_TYPES.map((type) => (
          <option key={type} value={type}>
            {t(`enquiryForm.${ENQUIRER_LABEL_KEYS[type] || "enquirerOther"}`)}
          </option>
        ))}
      </select>
      <select
        name="purpose"
        value={data.purpose}
        onChange={change}
        className="zavion-input"
      >
        <option value="">{t("enquiryForm.purposePlaceholder")}</option>
        <option>{t("enquiryForm.purposeOffice")}</option>
        <option>{t("enquiryForm.purposeCoaching")}</option>
        <option>{t("enquiryForm.purposePodcast")}</option>
        <option>{t("enquiryForm.purposeMeetings")}</option>
        <option>{t("enquiryForm.purposeTraining")}</option>
        <option>{t("enquiryForm.purposeOther")}</option>
      </select>
      <textarea
        name="message"
        rows="5"
        placeholder={t("enquiryForm.messagePlaceholder")}
        value={data.message}
        onChange={change}
        className="zavion-input resize-none"
      />
      {state === "error" && <p className="text-sm text-red-300">{errorMsg}</p>}
      <button
        disabled={state === "loading"}
        className="group flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9A15A] to-[#E4C98A] px-6 py-4 font-semibold text-[#08070A] disabled:opacity-60"
      >
        {state === "loading" ? t("enquiryForm.sending") : t("enquiryForm.sendEnquiry")}{" "}
        <ArrowUpRight size={17} />
      </button>
    </form>
  );
}
