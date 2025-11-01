import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { User } from '../models/user.models.js'
import jwt from "jsonwebtoken";

const validateEmail = (email) => {
  const regex = /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/
  if (typeof email === 'string' && email.trim() !== '' && email.match(regex)) {
    return true;
  }
  return false
}

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId)
    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false })

    return { accessToken, refreshToken }
  } catch (error) {
    throw new ApiError(
      500,
      'Something went wrong while generating the access and refresh token'
    )
  }
}

const generateAccessToken = async (userId) => {
  try {
    const user = await User.findById(userId)
    const accessToken = user.generateAccessToken()
    return { accessToken }
  } catch (error) {
    throw new ApiError(
      500,
      'Something went wrong while generating the access and refresh token'
    )
  }
}

const registerUser = asyncHandler(async (req, res) => {

  const { fullname, email, password } = req.body

  if (
    [fullname, email, password].some((field) => field?.trim() === '')
  ) {
    throw new ApiError(400, 'All fields are required')
  }

  if (!validateEmail(email)) {
    throw new ApiError(401, 'Please enter a valid email address')
  }

  const existedUser = await User.findOne({
    $or: [{ email }],
  })

  if (existedUser) {
    throw new ApiError(409, 'User with email already exists')
  }

  const user = await User.create({
    fullname,
    email,
    password,
  })

  const createdUser = await User.findById(user._id).select(
    '-password -refreshToken'
  )

  if (!createdUser) {
    throw new ApiError(500, 'Something went wrong while registering the user')
  }

  return res
    .status(201)
    .json(new ApiResponse(201, createdUser, 'User Registered Successfully'))

})

const loginUser = asyncHandler(async (req, res) => {

  const { email, password } = req.body

  if (!email || email.trim() === "" || !password || password.trim() === "") {
    throw new ApiError(400, 'Email and password is required')
  }

  if (!validateEmail(email)) {
    throw new ApiError(401, 'The email entered is not valid')
  }

  const user = await User.findOne({
    $or: [{ email }],
  })

  if (!user) {
    throw new ApiError(400, 'User does not exist')
  }

  const isPasswordValid = await user.isPasswordCorrect(password)

  if (!isPasswordValid) {
    throw new ApiError(400, 'Invalid Credentials')
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(
    user._id
  )

  const loggedInUser = await User.findById(user._id).select(
    '-password -refreshToken'
  )

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "None"
  }

  return res
    .status(200)
    .cookie('accessToken', accessToken, options)
    .cookie('refreshToken', refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        'User logged in Successfully'
      )
    )
})

const logoutUser = asyncHandler(async (req, res) => {
  // Will logout User

  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshToken: 1,
      },
    },
    {
      new: true,
    }
  )

  const options = {
    httpOnly: true,
    secure: true,
    sameSite: "None"
  }

  return res
    .status(200)
    .clearCookie('accessToken', options)
    .clearCookie('refreshToken', options)
    .json(new ApiResponse(200, {}, 'User has been logged out Successfully'))
})

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies.refreshToken

  if (!incomingRefreshToken) {
    throw new ApiError(401, 'Unauthorized Access')
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET
    )

    if (!decodedToken) {
      throw new ApiError(401, 'Unauthorized Access')
    }

    const user = await User.findById(decodedToken?._id)

    if (!user) {
      throw new ApiError(401, 'Unauthorzed Access')
    }

    if (incomingRefreshToken !== user?.refreshToken) {
      throw new ApiError(
        401,
        'Your refresh Token has been expired or used. The user needs to log in again.'
      );
    }

    const options = {
      httpOnly: true,
      secure: true,
      sameSite: "None"
    }

    const { accessToken } = await generateAccessToken(
      user._id
    )

    return res
      .status(200)
      .cookie('accessToken', accessToken, options)
      .cookie('refreshToken', incomingRefreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken },
          'Access Token Refreshed'
        )
      )
  } catch (error) {
    throw new ApiError(400, 'Invalid Refresh Token')
  }
})

const getUser = asyncHandler(async (req, res) => {

  const user = req.user

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        user,
        "User retrieved Successfully"
      )
    )

})

export {
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  getUser
}
