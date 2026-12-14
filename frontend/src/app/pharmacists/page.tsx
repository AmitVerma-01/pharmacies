import { redirect } from "next/navigation";

export default function PharmacistsRedirectPage() {
  redirect("/drug-license#pharmacists");
}
