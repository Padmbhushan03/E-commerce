import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import Title from "../components/Title";
import { toast } from "react-toastify";

const Profile = () => {
  const { backendUrl, token } = useContext(ShopContext);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: {
      firstName: "",
      lastName: "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
    },
  });

  useEffect(() => {
    const fetchMe = async () => {
      try {
        if (!token) {
          setLoading(false);
          return;
        }
        const { data } = await axios.get(backendUrl + "/api/user/me", {
          headers: { token },
        });
        if (data.success) {
          const u = data.user || {};
          const fullName = (u.name || "").trim();
          const [derivedFirst = "", ...rest] = fullName.split(" ");
          const derivedLast = rest.join(" ").trim();
          const address = {
            firstName: u.address?.firstName || derivedFirst,
            lastName: u.address?.lastName || derivedLast,
            street: u.address?.street || "",
            city: u.address?.city || "",
            state: u.address?.state || "",
            zipCode: u.address?.zipCode || "",
            country: u.address?.country || "",
          };
          setUser({ ...u, address });
          setForm({
            name: fullName,
            email: u.email || "",
            phone: u.phone || "",
            address,
          });
        } else {
          toast.error(data.message);
        }
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchMe();
  }, [backendUrl, token]);

  const updateField = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("address.")) {
      const key = name.replace("address.", "");
      setForm((prev) => ({ ...prev, address: { ...prev.address, [key]: value } }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const onSave = async () => {
    try {
      const { data } = await axios.put(backendUrl + "/api/user/me", form, {
        headers: { token },
      });
      if (data.success) {
        setUser(data.user);
        toast.success("Profile updated");
        setEditing(false);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const firstNameForGreeting = (() => {
    const n = (user?.name || "").trim();
    if (n) return n.split(" ")[0];
    return user?.address?.firstName || "";
  })();

  return (
    <div className="border-t pt-16 min-h-[60vh]">
      <div className="text-2xl mb-6">
        <Title text1={"MY"} text2={"PROFILE"} />
      </div>
      {loading ? (
        <p>Loading...</p>
      ) : !token ? (
        <p>Please log in to view your profile.</p>
      ) : user ? (
        <div className="grid grid-cols-1 gap-8 max-w-4xl">
          <div className="flex items-center gap-4 p-4 bg-slate-100 rounded">
            <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center text-lg font-semibold">
              {(firstNameForGreeting || user.email || "?").slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="text-black text-base">Hi{firstNameForGreeting ? `, ${firstNameForGreeting}` : ""}</p>
              <p className="text-gray-600 text-sm">{user.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div>
                <p className="text-gray-500 text-sm mb-1">Name</p>
                {editing ? (
                  <input name="name" value={form.name} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                ) : (
                  <p className="text-black">{user.name || `${user.address?.firstName || ""}${user.address?.lastName ? ` ${user.address?.lastName}` : ""}`}</p>
                )}
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1">Email</p>
                {editing ? (
                  <input name="email" type="email" value={form.email} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                ) : (
                  <p className="text-black">{user.email}</p>
                )}
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1">Phone</p>
                {editing ? (
                  <input name="phone" value={form.phone} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                ) : (
                  <p className="text-black">{user.phone || "—"}</p>
                )}
              </div>
            </div>
            <div className="space-y-4">
              <p className="text-gray-700 font-medium">Shipping Address</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {editing ? (
                  <>
                    <input name="address.firstName" placeholder="First Name" value={form.address.firstName} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                    <input name="address.lastName" placeholder="Last Name" value={form.address.lastName} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                    <input name="address.street" placeholder="Street" value={form.address.street} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full sm:col-span-2" />
                    <input name="address.city" placeholder="City" value={form.address.city} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                    <input name="address.state" placeholder="State" value={form.address.state} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                    <input name="address.zipCode" placeholder="Zip Code" value={form.address.zipCode} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                    <input name="address.country" placeholder="Country" value={form.address.country} onChange={updateField} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" />
                  </>
                ) : (
                  <div className="text-black space-y-1 sm:col-span-2">
                    <p>{user.address?.firstName} {user.address?.lastName}</p>
                    <p>{user.address?.street}</p>
                    <p>{user.address?.city} {user.address?.state} {user.address?.zipCode}</p>
                    <p>{user.address?.country}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            {!editing ? (
              <button className="bg-black text-white px-6 py-2" onClick={() => setEditing(true)}>Edit Profile</button>
            ) : (
              <>
                <button className="bg-black text-white px-6 py-2" onClick={onSave}>Save</button>
                <button className="border border-gray-300 px-6 py-2" onClick={() => setEditing(false)}>Cancel</button>
              </>
            )}
          </div>
        </div>
      ) : (
        <p>Could not load profile.</p>
      )}
    </div>
  );
};

export default Profile;