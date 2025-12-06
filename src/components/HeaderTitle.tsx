interface HeaderTitleProps {
    title: string;
}

const HeaderTitle = ({ title }: HeaderTitleProps) => {
    return (
        <div className="w-full my-2  border-b border-[#ccc]">
            <div className="inline-block border-b border-black">
                <h2 className="text-xl font-semibold leading-[1.42857143]">{title}</h2>
                {/* <div className="flex h-1 mt-1">
                    <div className="bg-[#4E4E4E] dark:bg-[#dadada] h-1" style={{ width: "100%" }} />
                </div> */}
            </div>
            {/* <div className="bg-[#CCC] h-1 w-full -mt-1" /> */}
        </div>
    )
}

export default HeaderTitle