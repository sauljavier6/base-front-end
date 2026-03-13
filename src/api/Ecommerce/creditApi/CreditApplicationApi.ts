const token = localStorage.getItem('token')

type SubmitCreditApplicationInput = {
  product: {
    productId: number | null;
    price: number;
    downPayment: number;
    monthlyCredit: number;
  };
  personal: {
    fullName: string;
    idNumber: string;
    phone: string;
  };
  address: {
    street: string;
    extNumber: string;
    intNumber: string;
    neighborhood: string;
    zipCode: string;
    city: string;
    state: string;
  };
  employment: {
    occupation: string;
    companyName: string;
    monthlyIncome: string;
    employmentStatus: string;
    yearsAtJob: string;
    monthsAtJob: string;
  };
  review: {
    reference1Name: string;
    reference1Relation: string;
    reference1Phone: string;
    reference2Name: string;
    reference2Relation: string;
    reference2Phone: string;
  };
};

type SubmitFiles = {
  idFront?: File | null;
  idBack?: File | null;
};

export const submitCreditApplication = async (payload: SubmitCreditApplicationInput, files: SubmitFiles = {},) => {


  const formData = new FormData();
  formData.append("ID_Product", String(payload.product.productId || ""));
  formData.append("ListPrice", String(payload.product.price || 0));
  formData.append("DownPayment", String(payload.product.downPayment || 0));
  formData.append(
    "TotalFinanced",
    String(Math.max(Number(payload.product.price || 0) - Number(payload.product.downPayment || 0), 0)),
  );
  formData.append("MonthlyPaymentEstimate", String(payload.product.monthlyCredit || 0));

  formData.append("FullName", payload.personal.fullName || "");
  formData.append("IDNumber", payload.personal.idNumber || "");
  formData.append("Phone", payload.personal.phone || "");

  formData.append("Street", payload.address.street || "");
  formData.append("ExtNumber", payload.address.extNumber || "");
  formData.append("IntNumber", payload.address.intNumber || "");
  formData.append("Neighborhood", payload.address.neighborhood || "");
  formData.append("ZipCode", payload.address.zipCode || "");
  formData.append("City", payload.address.city || "");
  formData.append("StateAddress", payload.address.state || "");

  formData.append("Occupation", payload.employment.occupation || "");
  formData.append("CompanyName", payload.employment.companyName || "");
  formData.append("MonthlyIncome", payload.employment.monthlyIncome || "0");
  formData.append("EmploymentStatus", payload.employment.employmentStatus || "");
  formData.append("YearsAtJob", payload.employment.yearsAtJob || "0");
  formData.append("MonthsAtJob", payload.employment.monthsAtJob || "0");

  formData.append("Ref1Name", payload.review.reference1Name || "");
  formData.append("Ref1Relation", payload.review.reference1Relation || "");
  formData.append("Ref1Phone", payload.review.reference1Phone || "");
  formData.append("Ref2Name", payload.review.reference2Name || "");
  formData.append("Ref2Relation", payload.review.reference2Relation || "");
  formData.append("Ref2Phone", payload.review.reference2Phone || "");

  if (files.idFront) formData.append("idFront", files.idFront);
  if (files.idBack) formData.append("idBack", files.idBack);

  const res = await fetch(`${import.meta.env.VITE_API_URL}/ecommerce/credito`, {
    method: "POST",
    headers: {
      'Authorization': `Bearer ${token}`
    },
    body: formData,
  });

  let json: any = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (!res.ok) {
    throw new Error(json?.message || "No se pudo enviar la solicitud de crédito");
  }

  return json;
};

