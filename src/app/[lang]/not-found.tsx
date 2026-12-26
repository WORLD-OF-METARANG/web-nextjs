import NotFoundPage from "@/components/error/NotFoundPage";
import { getLangArray, getMainFile } from "@/components/utils/actions";
import { requestLang } from "../../lib/seo/request-lang";

export default async function LangNotFound() {
  const lang = requestLang().value;
  const langArray = await getLangArray();
  const langData = langArray.find((language: { code: string }) => language.code === lang);
  const mainData = langData ? await getMainFile(langData) : null;

  return (
    <NotFoundPage
      lang={lang}
      params={{ lang }}
      langData={langData}
      langArray={langArray}
      mainData={mainData}
    />
  );
}
