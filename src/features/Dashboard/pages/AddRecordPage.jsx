import React, { useState } from 'react';
// import { addDistribution } from '../api/distributions';
import { useNavigate } from 'react-router-dom';
import {Form, Input, Button} from "@heroui/react";

const AddRecordPage = () => {

  const [errors, setErrors] = React.useState({});

  const onSubmit = (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(e.currentTarget));

    if (!data.username) {
      setErrors({username: "Username is required"});

      return;
    }

    // const result = callServer(data);

    setErrors(result.errors);
  };
  return (
    <Form
      className="w-full max-w-xs flex flex-col gap-3"
      validationErrors={errors}
      onSubmit={onSubmit}
    >
        <Input
          label="Username"
          labelPlacement="outside"
          name="username"
          placeholder="Enter your username"
        />
        <Button type="submit" variant="flat">
          Submit
        </Button>
    </Form>
  );
};

export default AddRecordPage;



