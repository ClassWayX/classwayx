'use client'

import {Button} from "@/components/ui/button";
import getSession from "@/utils/getSession";
import {useState} from "react";

export default function GetSession({ cookie }: { cookie: string }) {
  const [text, setText] = useState<string>("");

  const clientGetSession = async (cookie: string) => {
    if (text !== "") {
      setText("");
      return
    }

    const result = await getSession(cookie);
    setText(JSON.stringify(result, null, 2));
  }

  return <>
    <Button onClick={() => clientGetSession(cookie)}>
      {(text === '') ? "获得 Session" : "清空 Session"}
    </Button>
    <p>{text}</p>
  </>
}