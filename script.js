async function uploadFile() {
  const fileInput = document.getElementById("fileInput");
  const targetSize = document.getElementById("targetSize").value;
  const message = document.getElementById("message");

  if (!fileInput.files.length) {
    message.textContent = "Please select a JPG image.";
    return;
  }

  if (!targetSize) {
    message.textContent = "Please enter target size in KB.";
    return;
  }

  const formData = new FormData();
  formData.append("file", fileInput.files[0]);
  formData.append("targetSize", targetSize);

  message.textContent = "Compressing...";

  try {
    const response = await fetch("/optimize", {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      message.textContent = errorText;
      return;
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = fileInput.files[0].name;
    document.body.appendChild(a);
    a.click();
    a.remove();

    message.textContent = "Download started!";
  } catch (error) {
    message.textContent = "Error occurred during compression.";
  }
}
