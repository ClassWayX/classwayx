import CreateClassForm from "./_components/CreateClassForm";
import {requireUserId} from "@/utils/requireUserId";

export default async function CreateClass() {
  await requireUserId("/create-class");
  return <CreateClassForm />;
}
