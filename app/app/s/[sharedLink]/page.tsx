import {redirect} from "next/navigation";

export default async function SharedPage(props: PageProps<"/s/[sharedLink]">) {
  redirect(`/s/${(await props.params).sharedLink}/clusters`);
}
