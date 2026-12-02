import CreateClassForm from "./_components/CreateClassForm";
import {requirePageSession} from "@/utils/requirePageSession";

export default async function CreateClass() {
  await requirePageSession("/create-class");
  return <CreateClassForm />;
}
