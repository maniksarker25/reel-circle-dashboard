"use client";

import React from "react";
import CmsDocumentEditor from "@/components/cms/CmsDocumentEditor";
import { useGetAboutUsQuery, useUpdateAboutUsMutation } from "@/redux/features/cms/cmsApi";

export default function AboutUsPage() {
  const { data, isLoading, isError, error, refetch } = useGetAboutUsQuery();
  const [updateAboutUs, { isLoading: isSaving }] = useUpdateAboutUsMutation();

  return (
    <CmsDocumentEditor
      pageTitle="About Us"
      cardTitle="About ReelCircle"
      confirmTitle="Update About Us !"
      confirmMessage="Are you sure you want to update the About Us page? The app shows the new text within a minute."
      document={data}
      isLoading={isLoading}
      isError={isError}
      error={error}
      refetch={refetch}
      onSave={(payload) => updateAboutUs(payload).unwrap()}
      isSaving={isSaving}
    />
  );
}
